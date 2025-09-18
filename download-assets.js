const fs = require('fs');
const path = require('path');
const https = require('https');
const { promisify } = require('util');

const mkdir = promisify(fs.mkdir);
const fileExists = promisify(fs.access);

// List of image URLs to download from the website
const imageUrls = [
    'https://dollface-cto.fun/banner.jpg',
    'https://dollface-cto.fun/text.png',
    'https://dollface-cto.fun/eth.png',
    'https://dollface-cto.fun/dex.png',
    'https://dollface-cto.fun/dextools.png',
    'https://dollface-cto.fun/uni.png',
    'https://dollface-cto.fun/dollsit.png',
    'https://dollface-cto.fun/wallet.gif',
    'https://dollface-cto.fun/eth1.gif',
    'https://dollface-cto.fun/uniswap.gif',
    'https://dollface-cto.fun/swap.gif',
    'https://dollface-cto.fun/image1.gif',
    'https://dollface-cto.fun/image2.gif',
    'https://dollface-cto.fun/image3.gif',
    'https://dollface-cto.fun/image4.gif',
    'https://dollface-cto.fun/image5.gif',
    'https://dollface-cto.fun/image6.gif',
    'https://dollface-cto.fun/socialdoll.png',
    'https://dollface-cto.fun/doll.gif',
    'https://dollface-cto.fun/remote.jpg',
    'https://dollface-cto.fun/tweet.jpg'
];

// Ensure assets directory exists
const assetsDir = path.join(__dirname, 'assets');
async function ensureDir(dir) {
    try {
        await fileExists(dir);
    } catch (err) {
        await mkdir(dir, { recursive: true });
        console.log(`Created directory: ${dir}`);
    }
}

// Download a single image
function downloadImage(url, outputPath) {
    return new Promise((resolve, reject) => {
        https.get(url, (response) => {
            if (response.statusCode !== 200) {
                reject(new Error(`Failed to download ${url}, status code: ${response.statusCode}`));
                return;
            }

            const fileStream = fs.createWriteStream(outputPath);
            response.pipe(fileStream);

            fileStream.on('finish', () => {
                fileStream.close();
                console.log(`Downloaded: ${url} -> ${outputPath}`);
                resolve();
            });

            fileStream.on('error', (err) => {
                fs.unlink(outputPath, () => {}); // Delete the file if there was an error
                reject(err);
            });
        }).on('error', reject);
    });
}

// Download all images
async function downloadAllImages() {
    await ensureDir(assetsDir);
    
    const promises = imageUrls.map(url => {
        const filename = path.basename(url);
        const outputPath = path.join(assetsDir, filename);
        return downloadImage(url, outputPath);
    });
    
    try {
        await Promise.all(promises);
        console.log('All images downloaded successfully!');
    } catch (err) {
        console.error('Error downloading images:', err);
    }
}

// Run the download
downloadAllImages();