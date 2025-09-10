"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const fs = require("fs");
const path = require("path");
// Check for command line argument
if (process.argv.length < 3) {
    console.error("Usage: npm start <image.ppm>");
    process.exit(1);
}
const filePath = process.argv[2];
// Validate file extension
if (path.extname(filePath).toLowerCase() !== ".ppm") {
    console.error("Error: Only .ppm files are supported.");
    process.exit(1);
}
// Read the PPM file
fs.readFile(filePath, (err, data) => {
    if (err) {
        console.error(`Error reading file: ${err.message}`);
        process.exit(1);
    }
    console.log(`Successfully opened file: ${filePath}`);
    // You can add further processing of the PPM data here
});
//# sourceMappingURL=index.js.map