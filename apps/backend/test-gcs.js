const q = encodeURIComponent('"Zepto" "Nikhil Nahar" site:linkedin.com/in');
const url = `https://www.googleapis.com/customsearch/v1?key=AIzaSyCrPXz4HduHbCUbo8sWrEwQGrRX0SG7Ebc&cx=961aac1f201c5459b&q=${q}`;
fetch(url).then(r=>r.json()).then(d=>console.log(JSON.stringify(d, null, 2)));
