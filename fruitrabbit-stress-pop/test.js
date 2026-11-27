const jsdom = require("jsdom");
const { JSDOM } = jsdom;
const fs = require("fs");

const html = fs.readFileSync("index.html", "utf-8");

const dom = new JSDOM(html, { runScripts: "dangerously", resources: "usable" });

dom.window.onerror = function (msg, url, line) {
  console.log("Error:", msg, "at line", line);
};

setTimeout(() => {
  console.log("Testing complete. Any errors would be printed above.");
}, 3000);
