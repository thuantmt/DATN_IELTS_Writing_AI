const {database,runNode}=require("./database.cjs");
const {readdirSync}=require("node:fs");
const url=database(true);
const env={...process.env,DATABASE_URL:url,TEST_DATABASE_URL:url,WRITEPATH_TEST_RUN:"1",AI_API_KEY:"",AI_BASE_URL:"",AI_MODEL:"",SMTP_HOST:"",SMTP_FROM:""};
runNode([require.resolve("prisma/build/index.js"),"migrate","deploy"],env);
runNode([require.resolve("typescript/bin/tsc"),"-p","tsconfig.json"],env);
runNode(["dist/seed.js"],env);
const specs=readdirSync("test").filter(path=>path.endsWith(".test.cjs")).map(path=>"test/"+path);
runNode(["--test","--test-concurrency=1",...specs],env);

