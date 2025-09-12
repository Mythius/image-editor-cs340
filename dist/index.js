"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const fs = require("fs");
const path = require("path");
class Color {
    red = 0;
    green = 0;
    blue = 0;
    constructor(red = 0, green = 0, blue = 0) {
        this.red = red;
        this.green = green;
        this.blue = blue;
    }
    toString() {
        return `${this.red} ${this.green} ${this.blue}`;
    }
}
class Image {
    pixels = [[]];
    constructor(width = 0, height = 0) {
        this.pixels = [];
        for (let i = 0; i < width; i++) {
            let col = [];
            for (let j = 0; j < height; j++) {
                col.push(new Color());
            }
            this.pixels.push(col);
        }
    }
    set(x, y, c) {
        if (!this.pixels)
            return;
        if (!this.pixels[x]) {
            console.warn(`X: ${x} is out of bounds`);
            return;
        }
        this.pixels[x][y] = c;
    }
    get(x, y) {
        if (!this.pixels[x])
            return;
        return this.pixels[x][y];
    }
    saveToFile(filename) {
        if (!this.pixels[0] || !this.pixels[0][0])
            return false;
        let output = `P3\n${this.pixels.length} ${this.pixels[0].length}\n255\n`;
        for (let y = 0; y < this.pixels[0].length; y++) {
            let row = this.pixels.map((e) => e[y]?.toString());
            output += row.join("   ") + "\n";
        }
        try {
            fs.writeFileSync(filename, output);
        }
        catch (e) {
            console.error(e);
        }
    }
    get width() {
        return this.pixels.length;
    }
    get height() {
        if (!this.pixels[0])
            throw new Error("Image has width of 0");
        return this.pixels[0].length;
    }
    logDimensions() {
        console.log("Width:" + this.pixels[0]?.length + ", Height: " + this.pixels.length);
    }
    forEachColor(callback) {
        for (let y = 0; y < this.height; y++) {
            for (let x = 0; x < this.width; x++) {
                let c = this.pixels[x]?.[y];
                if (!c)
                    continue;
                callback(c, x, y);
            }
        }
    }
}
async function filePathToImage(filename) {
    let text = await fs.promises.readFile(filename, "utf-8");
    let data = text.replaceAll("\n", " ").replaceAll("\r", "");
    let arr = data.split(" ").filter((e) => e);
    let i = 0;
    i++;
    let w = Number(arr[i++]);
    let h = Number(arr[i++]);
    i++; // max color value;
    let IMG = new Image(w, h);
    for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
            let color = IMG.get(x, y);
            if (!color)
                throw new Error("Out of Bounds");
            color.red = Number(arr[i++]);
            color.green = Number(arr[i++]);
            color.blue = Number(arr[i++]);
        }
    }
    return IMG;
}
function invertImage(img) {
    img.forEachColor((c) => {
        c.red = 255 - c.red;
        c.green = 255 - c.green;
        c.blue = 255 - c.blue;
    });
}
function grayScale(img) {
    img.forEachColor((c) => {
        let avg = Math.floor((c.red + c.green + c.blue) / 3);
        c.red = avg;
        c.blue = avg;
        c.green = avg;
    });
}
function emboss(img) {
    for (let x = img.width - 1; x >= 0; --x) {
        for (let y = img.height - 1; y >= 0; --y) {
            let c = img.get(x, y);
            if (!c)
                throw new Error("C not found");
            let diff = 0;
            if (x > 0 && y > 0) {
                let ulc = img.get(x - 1, y - 1);
                if (!ulc)
                    throw new Error("ULC out of bounds");
                if (Math.abs(c.red - ulc.red) > Math.abs(diff))
                    diff = c.red = ulc.red;
                if (Math.abs(c.green - ulc.green) > Math.abs(diff))
                    diff = c.green = ulc.green;
                if (Math.abs(c.blue - ulc.blue) > Math.abs(diff))
                    diff = c.blue = ulc.blue;
                let grayLevel = Math.max(0, Math.min(128 + diff, 255));
                c.red = grayLevel;
                c.blue = grayLevel;
                c.green = grayLevel;
            }
        }
    }
}
function motionblur(img, length = 5) {
    if (length < 1)
        return;
    img.forEachColor((c, x, y) => {
        let maxX = Math.min(img.width - 1, x + length - 1);
        for (let i = x + 1; i <= maxX; i++) {
            let tmp = img.get(i, y);
            if (!tmp)
                throw new Error("No Color Exists at i,x");
            c.red += tmp.red;
            c.green += tmp.green;
            c.blue += tmp.blue;
        }
        let delta = maxX - x + 1;
        c.red /= delta;
        c.green /= delta;
        c.blue /= delta;
    });
}
if (process.argv.length < 5) {
    console.error("Usage: npm start <image.ppm> <out.ppm> <grayscale|invert|emboss|motionblur> {motion-blur-length}");
    process.exit(1);
}
async function main() {
    // console.log(process.argv);
    let ipath = process.argv[2];
    let opath = process.argv[3];
    let method = process.argv[4];
    let mbl = process.argv[5], mbli;
    if (ipath && opath && method) {
        ipath = ipath;
        opath = opath;
        method = method;
        let img = await filePathToImage(ipath);
        img.logDimensions();
        console.log("Editing Image for " + method);
        switch (method) {
            case "grayscale":
                grayScale(img);
                break;
            case "invert":
                invertImage(img);
                break;
            case "emboss":
                emboss(img);
                break;
            case "motionblur":
                mbli = Number(mbl);
                if (isNaN(mbli)) {
                    throw new Error("motion-blur-length is not a number");
                }
                motionblur(img, mbli);
                break;
            default:
                console.error(`No ImageEdit Method Called: ${method}`);
        }
        img.saveToFile(opath);
        console.log("Program Finished");
    }
    else {
        console.log(ipath);
        console.log(opath);
        console.log(method);
    }
}
main();
//# sourceMappingURL=index.js.map