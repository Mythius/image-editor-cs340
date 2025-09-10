const fs = require("fs");
const path = require("path");

if (process.argv.length < 3) {
  console.error("Usage: npm start <image.ppm>");
  process.exit(1);
}

const filePath = process.argv[2];

if (path.extname(filePath).toLowerCase() !== ".ppm") {
  console.error("Error: Only .ppm files are supported.");
  process.exit(1);
}

fs.readFile(filePath, (err: any, data: any) => {
  if (err) {
    console.error(`Error reading file: ${err.message}`);
    process.exit(1);
  }
  console.log(`Successfully opened file: ${filePath}`);
});
