import 'dotenv/config';
import mongoose from 'mongoose';
if(!process.env.MONGODB_URI||process.env.MONGODB_URI.includes('<db_password>')){console.log('Database configuration still needs the owner password.');process.exit(2);}
try{await mongoose.connect(process.env.MONGODB_URI,{serverSelectionTimeoutMS:12000,maxPoolSize:2});await mongoose.connection.db.command({ping:1});console.log(JSON.stringify({connected:true,database:mongoose.connection.name}));}catch(error){console.log(JSON.stringify({connected:false,errorType:error.name,code:error.code||null}));process.exitCode=1;}finally{await mongoose.disconnect();}
