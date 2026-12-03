/** @type {NodeJS.Require} */
// @ts-nocheck
var require = require;
const archiver = require("archiver");
const tar = require("tar");

module.exports = function initCdn({ express, path, fs, jsonfile }) {
    const router = express.Router();
    const rootDir = path.join(__dirname, '..');
    /**
        * @class CDN
    */
    class CDN {
        /**
            * @type {bool}
        */
        active;
        /**
            * @type {string}
        */
        layest;
        webLink;
        apiLink;
        /**
            * @type {any}
        */
        port;
        appInfo;
        public_key;

        /**
            * @constructor
        */
        constructor(port, isHosted = false) {
            this.active = true;
            this.port = port;
            this.latest = "v2";
            this.webLink = isHosted ? 'https://fundusguardai.onrender.com' : 'http://127.0.0.1:5000';
            this.apiLink = isHosted ? 'https://fgai.vercel.app' : 'http://127.0.0.1:8000';
            this.appInfo = jsonfile.readFileSync('./public/manifest.json');
            this.public_key = this.appInfo.icons[1].sizes.replace('x1500', '') * 1;
        }
    }

    // Version 1.0 resource distribution
    router.get('/v1/css/fgai.min.css', (req, res) => {
        res.status(200).sendFile(path.join(rootDir, 'contents', 'v1', 'style.css'));
    });

    router.get('/v1/css/fgai.css', (req, res) => {
        res.redirect('/cdn/v1/css/fgai.min.css');
    });

    router.get('/v1/js/fgai.js', (req, res) => {
        res.status(200).sendFile(path.join(rootDir, 'contents', 'v1', 'script.js'));
    });

    // Version 2.0 resource distribution
    router.get('/v2/css/fgai.min.css', (req, res) => {
        res.status(200).sendFile(path.join(rootDir, 'contents', 'v2', 'style.css'));
    });

    router.get('/v2/css/fgai.css', (req, res) => {
        res.redirect('/cdn/v2/css/fgai.min.css');
    });

    router.get('/v2/js/fgai.js', (req, res) => {
        res.status(200).sendFile(path.join(rootDir, 'contents', 'v2', 'script.js'));
    });

    // Download zip archive folder
    router.get("/download/zip/:version", (req, res) => {
        const version = req.params.version == 'latest' ? cdn.latest : req.params.version;
        const folderPath = path.join(rootDir, 'contents', version); 
        if (!fs.existsSync(folderPath)) {
            return res.status(404).json({ error: 404, message: "Version compress directory not found! Verify the download link or visit https://fundusguardai.vercel.app/docs" });
        }
        res.setHeader("Content-Disposition", `attachment; filename=fgai@${version}.zip`);
        res.setHeader("Content-Type", "application/zip");
        const archive = archiver("zip", { zlib: { level: 9 } });
        archive.pipe(res);
        archive.directory(folderPath, false);
        archive.finalize();
    });

    // Download tgz archive folder
    router.get("/download/tgz/:version", async (req, res) => {
        const version = req.params.version == 'latest' ? cdn.latest : req.params.version;
        const folderPath = path.join(rootDir, "contents", version);
        const tarFilePath = path.join(rootDir, `${version}.tgz`);
        if (!fs.existsSync(folderPath)) {
            return res.status(404).json({ error: 404, message: "Version compress directory not found! Verify the download link or visit https://fundusguardai.vercel.app/docs" });
        }
        await tar.c(
            {
                gzip: true,
                file: tarFilePath,
                cwd: folderPath,
            },
            fs.readdirSync(folderPath)
        );
        res.setHeader("Content-Disposition", `attachment; filename=fgai@${version}.tgz`);
        res.setHeader("Content-Type", "application/gzip");
        res.sendFile(tarFilePath, (err) => {
            if (err) {
                res.status(500).json({ error: "Failed to send file", message: err });
            }
            fs.unlinkSync(tarFilePath);
        });
    });

    // Default download route to the zip download
    router.get("/download/:version", (req, res) => {
        const version = req.params.version == 'latest' ? cdn.latest : req.params.version;
        res.status(200).redirect(`/download/zip/${version}`);
    });

    router.get("/install/:package/fgai", async (req, res) => {
        const package = ['pip', 'jpack', 'npm'].includes(req.params.package) ? req.params.package : 'npm';
        const folderPath = path.join(rootDir, "packets", package);
        if (!fs.existsSync(folderPath)) {
            return res.status(404).json({ error: 404, message: "Package not found! Verify the installation link or visit https://fundusguardai.vercel.app/docs" });
        }
        if (package == 'npm') {
            const folderPath = path.join(rootDir, "packets/npm");
            const packageName = "fgai";
            const tarFilePath = path.join("/tmp", `${packageName}.tgz`);
            try {
                await tar.c(
                    {
                        gzip: true,
                        file: tarFilePath,
                        cwd: folderPath,
                        prefix: 'package/',
                    },
                    fs.readdirSync(folderPath)
                );
                res.setHeader("Content-Disposition", `attachment; filename=${packageName}.tgz`);
                res.setHeader("Content-Type", "application/gzip");
                res.sendFile(tarFilePath, (err) => {
                    if (err) {
                        console.error("Send error:", err);
                        return res.status(500).json({ error: "Failed to send file", message: err.message });
                    }
                    fs.unlink(tarFilePath, () => { });
                });
            } catch (err) {
                console.error("Error creating tar:", err);
                return res.status(500).json({ error: "Tar creation failed", message: err.message });
            }
        } else {
            res.setHeader("Content-Disposition", `attachment; filename=fgai.zip`);
            res.setHeader("Content-Type", "application/zip");
            const archive = archiver("zip", { zlib: { level: 9 } });
            archive.pipe(res);
            archive.directory(folderPath, false);
            archive.finalize();
        }
    });


    return { router, CDN };
};

// module.exports = {
//     router,
//     CDN
// };