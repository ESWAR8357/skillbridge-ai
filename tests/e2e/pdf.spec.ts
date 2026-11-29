import { test, expect } from "@playwright/test";
function pdfBuffer() {
  const content =
    "BT /F1 12 Tf 50 750 Td (Education Projects React JavaScript GitHub portfolio 30% improvement) Tj ET";
  const objects = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
    "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>",
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>",
    `<< /Length ${content.length} >>\nstream\n${content}\nendstream`,
  ];
  let pdf = "%PDF-1.4\n";
  const offsets = [0];
  objects.forEach((obj, i) => {
    offsets.push(Buffer.byteLength(pdf));
    pdf += `${i + 1} 0 obj\n${obj}\nendobj\n`;
  });
  const start = Buffer.byteLength(pdf);
  pdf +=
    "xref\n0 6\n0000000000 65535 f \n" +
    offsets
      .slice(1)
      .map((n) => String(n).padStart(10, "0") + " 00000 n \n")
      .join("") +
    "trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n" +
    start +
    "\n%%EOF";
  return Buffer.from(pdf);
}
test("extracts a real PDF locally and recovers from invalid files", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Explore demo" }).click();
  await page
    .getByRole("button", { name: "Resume studio", exact: true })
    .click();
  await page
    .locator("input[type=file]")
    .setInputFiles({
      name: "synthetic-resume.pdf",
      mimeType: "application/pdf",
      buffer: pdfBuffer(),
    });
  await expect(page.getByRole("textbox", { name:"Resume text", exact: true })).toHaveValue(
    /Education Projects React/,
  );
  await expect(page.getByRole("status")).toContainText("Nothing was uploaded");
  await page.getByRole("button", { name: "Analyze resume" }).click();
  await expect(page.getByText("Skills found")).toBeVisible();
  await page
    .locator("input[type=file]")
    .setInputFiles({
      name: "invalid.pdf",
      mimeType: "application/pdf",
      buffer: Buffer.from("not a PDF"),
    });
  await expect(page.getByRole("status")).not.toContainText(
    "Nothing was uploaded",
  );
  await expect(page.getByRole("textbox", { name:"Resume text", exact: true })).toHaveValue(
    /Education Projects React/,
  );
});

