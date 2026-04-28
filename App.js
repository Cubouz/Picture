const cvs = document.getElementById("cvs");
const ctx = cvs.getContext("2d");

let detector, classifier;

async function loadModels() {
    detector = await cocoSsd.load();
    classifier = await mobilenet.load();
    console.log("AI Loaded");
}

loadModels();

function loadImg(file) {
    return new Promise(res => {
        let img = new Image();
        img.src = URL.createObjectURL(file);
        img.onload = () => res(img);
    });
}

async function analyze(img) {
    let predictions = await detector.detect(img);
    let classes = await classifier.classify(img);

    let hasPerson = predictions.some(p => p.class === "person");

    return {
        hasPerson,
        ratio: img.width / img.height
    };
}

async function run() {
    let files = document.getElementById("imgs").files;
    if (!files.length) return alert("Chọn ảnh!");

    let imgs = [];
    for (let f of files) imgs.push(await loadImg(f));

    let analyzed = [];
    for (let img of imgs) {
        analyzed.push({ img, ...(await analyze(img)) });
    }

    let main = analyzed.find(x => x.hasPerson) || analyzed[0];
    let banners = analyzed.filter(x => x.ratio > 1.6);
    let gallery = analyzed.filter(x => x !== main && x.ratio <= 1.6);

    // BG
    let grd = ctx.createLinearGradient(0,0,0,1920);
    grd.addColorStop(0,"#1a1a2e");
    grd.addColorStop(1,"#16213e");
    ctx.fillStyle = grd;
    ctx.fillRect(0,0,1080,1920);

    // Main
    ctx.drawImage(main.img, 180, 200, 720, 750);

    // Banner
    if (banners[0]) {
        ctx.drawImage(banners[0].img, 40, 40, 1000, 140);
    }

    // Grid
    let x = 50, y = 1050;
    let size = 150;

    gallery.forEach((g, i) => {
        ctx.drawImage(g.img, x, y, size, size);

        x += size + 20;
        if (x > 900) {
            x = 50;
            y += size + 20;
        }
    });

    // Text
    ctx.font = "bold 60px Arial";
    ctx.fillStyle = "white";
    ctx.fillText(document.getElementById("code").value, 100, 950);

    ctx.fillStyle = "red";
    ctx.fillText(document.getElementById("price").value, 100, 1020);

    // Watermark
    ctx.fillStyle = "yellow";
    ctx.fillText("cre HuynhVinhuytin", 250, 1850);
}
