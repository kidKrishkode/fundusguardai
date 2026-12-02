class Loader {
    constructor(options = {}) {
        this.active = options.active !== false;
        this.minDelay = typeof options.minDelay === "number" ? options.minDelay : 3000;
        this.selector =
        options.selector ||
        "header, section > div, main > div, .card, h1, h2, h3, p, span, a, img, input, select, textarea, button, footer";
        const customExclude = Array.isArray(options.exclude)
            ? options.exclude.join(", ")
            : options.exclude;
        this.exclude = customExclude
            ? `.no-skeleton, ${customExclude}`
            : ".no-skeleton";
        this.styleId = "sk-loader-style";
        this.layerId = "sk-loader-layer";
        this.previousOverflow = "";
        this.removed = false;
        this.timerId = null;
    }

    _injectStyles() {
        if (document.getElementById(this.styleId)) return;

        const style = document.createElement("style");
        style.id = this.styleId;
        style.textContent = `
        @keyframes sk-shimmer {
            0% { background-position: 200% 0; }
            100% { background-position: -200% 0; }
        }
        #${this.layerId} {
            position: fixed;
            inset: 0;
            background: #52555a;
            z-index: 9999;
            overflow: hidden;
            opacity: 1;
            transition: opacity 0.25s ease;
            pointer-events: auto;
        }
        #${this.layerId}.sk-fade-out {
            opacity: 0;
            pointer-events: none;
        }
        .sk-box {
            position: absolute;
            border-radius: 8px;
            background: linear-gradient(90deg, #e5e7eb 25%, #f3f4f6 50%, #e5e7eb 75%);
            background: linear-gradient(90deg, #c9ccd1 25%, #9b9b9d 50%, #c9cbcf 75%);
            background-size: 200% 100%;
            animation: sk-shimmer 1.2s infinite linear;
        }
        `;
        document.head.appendChild(style);
    }

    _buildBoxes(layer) {
        layer.innerHTML = "";

        const matches = Array.from(document.querySelectorAll(this.selector)).filter(
            (el) => !el.closest(this.exclude)
        );
        const leafMatches = matches.filter(
            (el) => !matches.some((other) => other !== el && el.contains(other))
        );

        const viewHeight = window.innerHeight || document.documentElement.clientHeight;
        const viewWidth = window.innerWidth || document.documentElement.clientWidth;
        const buffer = 120; // slight margin just outside the screen edge

        leafMatches.forEach((el) => {
            const rect = el.getBoundingClientRect();
            if (rect.width < 20 || rect.height < 14) return;

            const inView =
                rect.bottom >= -buffer &&
                rect.top <= viewHeight + buffer &&
                rect.right >= -buffer &&
                rect.left <= viewWidth + buffer;

            if (!inView) return;

            const box = document.createElement("div");
            box.className = "sk-box";
            box.style.left = rect.left + "px";
            box.style.top = rect.top + "px";
            box.style.width = rect.width + "px";
            box.style.height = rect.height + "px";

            const radius = getComputedStyle(el).borderRadius;
            if (radius && radius !== "0px") {
                box.style.borderRadius = radius;
            }

            layer.appendChild(box);
        });
    }

    create() {
        if (!this.active || !document.body) return;

        this.removed = false;
        this._injectStyles();

        let layer = document.getElementById(this.layerId);
        if (!layer) {
            layer = document.createElement("div");
            layer.id = this.layerId;
            document.body.appendChild(layer);
        }

        this.previousOverflow = document.body.style.overflow;
        document.body.style.overflow = "hidden";

        this._buildBoxes(layer);
        requestAnimationFrame(() => this._buildBoxes(layer));
    }

    remove(time = this.minDelay) {
        if (this.removed) return;

        const delay = Math.max(typeof time === "number" ? time : this.minDelay, this.minDelay);

        if (this.timerId) clearTimeout(this.timerId);

        this.timerId = setTimeout(() => {
            if (this.removed) return;
            this.removed = true;
            this.active = false;

            const layer = document.getElementById(this.layerId);
            const style = document.getElementById(this.styleId);

            if (layer) {
                layer.classList.add("sk-fade-out");
                setTimeout(() => {
                    layer.remove();
                    if (style) style.remove();
                }, 260);
            } else if (style) {
                style.remove();
            }

            document.body.style.overflow = this.previousOverflow || "";
        }, delay);
    }
}

class PopUp {
    constructor(type = 'normal', time = 3000, maxVisible = 5) {
        this.type = type;
        this.time = time;
        this.maxVisible = maxVisible;

        if(!document.querySelector('#popup-container')){
            const container = document.createElement('div');
            container.id = 'popup-container';
            container.style.position = 'fixed';
            container.style.bottom = '20px';
            container.style.right = '10px';
            container.style.zIndex = '999';
            container.style.display = 'flex';
            container.style.flexDirection = 'column-reverse';
            container.style.gap = '10px';
            document.body.appendChild(container);
        }
    }

    create(message = 'Some popup want to appear but due to permission limitation they are not shown in display.'){
        const container = document.querySelector('#popup-container');
        const div = document.createElement('div');
        div.className = 'popup';

        const timeoutId = setTimeout(() => {
            div.remove();
        }, this.time);

        div.innerHTML = `
            <div class="alert alert-${this.type === 'normal' ? 'secondary' : this.type} alert-dismissible fade show" role="alert">
                ${message}
                <button type="button" class="close" data-dismiss="alert" aria-label="Close" onclick="clearTimeout(${timeoutId}); document.querySelector('.${div.className}').remove();">
                    <span aria-hidden="true">&times;</span>
                </button>
            </div>
        `;

        container.appendChild(div);

        const popups = container.querySelectorAll('.popup');
        if (popups.length > this.maxVisible) {
            popups[0].remove();
        }
    }
    delete(){
        const popups = container.querySelectorAll('.popup');
        if(popups){
            for(let i=0; i<popups.length; i++){
                popups[i].remove();
            }
        }
    }
}
let pageSet = [];
let currentPage = [];
class System{
    constructor(){
        // this.color_theme = memory.local_memory.length!=0?memory.local_memory[0]?.value:'light';
        this.color_theme = "light";
    }
    init(){
        this.toggle_theme();
        this.VisiblePage();
    }
    alert(data){
        try{
            const alertId = "custom-alert";
            const alertHTML = `
                <section class="blbg" id="${alertId}">
                    <div class="alert ${data?.error>=200 && data?.error<= 299?'alert-success':data?.error>=400 && data?.error <= 600?'alert-warning':'alert-danger'}" role="alert">
                        <h4 class="alert-heading">${data?.error>=200 && data?.error<= 299?'Success':'Error'}: ${data?.error} 
                            <button type="button" class="close" data-dismiss="alert" aria-label="Close" onclick="document.getElementById('${alertId}').remove(); ${data?.mute!=true ?'window.location.reload()':''};">
                                <span aria-hidden="true">&times;</span>
                            </button>
                        </h4>
                        <p>${data?.message}</p>
                        <hr>
                        <p class="mb-0">If you see this message rapidly or unexpected way then please <a href="mailto:krishnendumitra24@gmail.com?subject=Unexpected%20Dialog%20popup%20coming%20in%20FundusGuardAi">contact us</a>.</p>
                    </div>
                </section>`;
            document.body.insertAdjacentHTML("beforeend", alertHTML);
        }catch(e){
            alert("Somthin went wrong! \n", e, String(data));
        }
    }
    encoder(plain_txt, key){
        const vocabulary = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789@!*+#%$&^,|?/";
        let cipher = "";
        key = key.repeat(Math.ceil(plain_txt.length / key.length));

        for(let i = 0; i < plain_txt.length; i++){
            let plain_txtIndex = vocabulary.indexOf(plain_txt[i]);
            let keyIndex = vocabulary.indexOf(key[i]);
            if(plain_txtIndex !== -1 && keyIndex !== -1){
                let newIndex = (plain_txtIndex + keyIndex) % vocabulary.length;
                cipher += vocabulary[newIndex];
            } else {
                cipher += plain_txt[i];
            }
        }
        return cipher;
    }
    objEncoder(obj, key='1441'){
        const encrypted = {};
        for (let field in obj) {
            const value = String(obj[field]);
            encrypted[field] = this.encoder(value, key);
        }
        return encrypted;
    }
    copy(id){
        const textToCopy = document.querySelector(id);
        const tempTextarea = document.createElement("textarea");
        tempTextarea.value = textToCopy.textContent;
        document.body.appendChild(tempTextarea);
        tempTextarea.select();
        tempTextarea.setSelectionRange(0, 99999);
        document.execCommand("copy");
        document.body.removeChild(tempTextarea);
        alert("Text has been copied to the clipboard!");
    }
    search(search_input_id, sample_space_class, type='list-item', search_key=''){
        let find = 0;
        let miss=0;
        let input = search_key==''?document.getElementById(`${search_input_id}`).value:search_key;
        input = input.toLowerCase();
        let x = document.getElementsByClassName(`${sample_space_class}`);
        for(let i = 0; i<x.length; i++){ 
            if(!x[i].textContent.toLowerCase().includes(input)){
                x[i].style.display = "none";
                miss++;
            }else{
                x[i].style.display = type; //list-item
                find++;
            }
        }
        if(miss>find && find==0 && miss!=0){
            document.getElementById(search_input_id+'DOD').style.display = "block";
        }else{
            document.getElementById(search_input_id+'DOD').style.display = "none";
        }
    }
    VisiblePage(){
        try{
            for(let i=0; i<pageSet.length; i++){
                document.querySelector("#"+pageSet[i]).style.display = "block";
            }
            this.setActiveMenu(currentPage[currentPage.length-1]);
        }catch(e){
            console.warn("New Problem: ",e);
        }
    }
    setActiveMenu(menuName) {
        const header = document.querySelector('#header');
        if (!header) return false;

        const normalizedPath = menuName.trim().toLowerCase().replace(/\s+/g, '-');
      
        const allLinks = header.querySelectorAll('.nav-link, .mobile-link');
        allLinks.forEach(link => link.classList.remove('active'));
      
        const activeLinks = header.querySelectorAll(`[data-path="${normalizedPath}"]`);
        
        if (activeLinks.length > 0) {
          activeLinks.forEach(link => link.classList.add('active'));
          return true;
        }
        return false;
    }
    toggle_theme(choise) {
        const savedTheme = choise?choise:(memory.local_memory[0]?.value || this.color_theme);
        const systemPrefersDark = window.matchMedia(
          "(prefers-color-scheme: dark)",
        ).matches;
      
        const theme = savedTheme ? savedTheme : systemPrefersDark ? "dark" : "light";
        document.documentElement.setAttribute("data-theme", theme);
        theme == 'light'?document.documentElement.classList.replace("dark", "light"):document.documentElement.classList.replace("light", "dark");
        theme == 'light'?this.color_theme = 'dark':this.color_theme = 'light';
        let [a, b] = theme=='light'?['block', 'none']:['none', 'block'];
        document.getElementById('sun-theme').style.display = a;
        document.getElementById('moon-theme').style.display = b;
        memory.local_memory[0] = {
            id: 0,
            name: "Theme",
            value: theme
        };
        system.pushDataBase();
    }
    pushDataBase(){
        memory.saveArray(memory.local_memory);
    }

    async getLegalContent(viewId = 0){
        try{
            const response = await fetch('/security', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'text/html'
                },
                body: JSON.stringify({ view: viewId }),

            });

            if (!response.ok) {
                throw new Error(`Server responded with status ${response.status}`);
            }

            const htmlContent = await response.text();
            const blbgDiv = document.createElement('div');
            blbgDiv.className = 'blbg';
            const legalSection = document.createElement('section');
            legalSection.id = 'legalDoc';
            blbgDiv.appendChild(legalSection);
            legalSection.innerHTML = htmlContent;

            document.body.appendChild(blbgDiv);

            if(viewId>1){
                document.querySelector('.license').innerText = document.querySelector('.license').textContent;
            }
        }catch(error){
            console.error('Error fetching legal content:', error);
            this.alert({'error': 500, 'message': "Failed to load the security content due to some unexpted error. Please try again some time later."})
        }
    }
    closeLegalContent(){
        const blbgElements = document.querySelectorAll('.blbg');
        blbgElements.forEach(el => {
            if (el.querySelector('#legalDoc')) {
                el.remove();
            }
        });
    }
}
let db;
class MEMORY{
    constructor(){
        this.local_memory=[];
        this.dbName = 'FGAIDB';
        this.dbVersion = 1;
    }
    openDB(){
        return new Promise((resolve, reject) => {
            const request = indexedDB.open(this.dbName, this.dbVersion);
            request.onerror = (event) => {
                reject('Error to opening database');
            };
            request.onsuccess = (event) => {
                db = event.target.result;
                resolve('Database opened successfully');
            };
            request.onupgradeneeded = (event) => {
                const db = event.target.result;
                const store = db.createObjectStore('data', { keyPath: 'id' });
            };
        });
    }
    async saveArray(array=this.local_memory){
        this.clearDB();
        await this.openDB();
        const transaction = db.transaction(['data'], 'readwrite');
        const store = transaction.objectStore('data');
        array.forEach(item => {
            store.put(item);
        });
    }
    async fetchArray(){
        await this.openDB();
        const transaction = db.transaction(['data'], 'readonly');
        const store = transaction.objectStore('data');
        const request = store.getAll();
        return new Promise((resolve, reject) => {
            request.onsuccess = (event) => {
                resolve(event.target.result);
            };
            request.onerror = (event) => {
                reject('Error to fetching data');
            };
        });
    }
    async clearDB(){
        await this.openDB();
        const transaction = db.transaction(['data'], 'readwrite');
        const store = transaction.objectStore('data');
        store.clear();
    }
    async pullDataBase(){
        this.local_memory = await this.fetchArray();
    }
}

let loader = new Loader();   
if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => loader.create(), { once: true });
} else {
    loader.create();
}

let system;
let memory;
document.addEventListener("DOMContentLoaded",() => {
    memory = new MEMORY();
    system = new System();
    if (document.readyState === "complete") {
        loader.remove(2000);
    } else {
        window.addEventListener("load", () => loader.remove(2000), { once: true });
    }

    document.addEventListener('keydown', function (event) {
        if(event.ctrlKey && event.key.toLowerCase() === 'k'){
            event.preventDefault();
            const searchInput = document.getElementById('search-input');
            if(searchInput){
                searchInput.focus();
                searchInput.select();
            }
        }
    });
    const urlParams = new URLSearchParams(window.location.search);
    if (window.self !== window.top || urlParams.get('fromApp') === 'FundusGuardAI') {
        const style = document.createElement('style');
        style.textContent = `
        body { width: 100%; overflow: hidden !important; }
        .page { scrollbar-color: transparent transparent !important; }
        `;
        document.head.appendChild(style);
        console.log("App container layout styles applied natively by the server.");
    }
    memory.pullDataBase();
    if(memory.local_memory!=[]){
        setTimeout(()=>{
            system.init();
        },1000);
    }
});

function route(link) {
    const params = new URLSearchParams(window.location.search);
    const token = params.get('token');
    const fromApp = params.get('fromApp');

    if (token) {
        try {
            const urlObj = new URL(link, window.location.origin);
            
            urlObj.searchParams.set('token', token);
            if (fromApp) {
                urlObj.searchParams.set('fromApp', fromApp);
            }
            
            link = urlObj.pathname + urlObj.search + urlObj.hash;
        } catch (e) {
            const separator = link.includes('?') ? '&' : '?';
            link = link + separator + "token=" + encodeURIComponent(token);
            if (fromApp) link = link + "&fromApp=" + encodeURIComponent(fromApp);
        }
    }
    
    window.location.href = link;
}

let menu = 0;
function toggle_menu(){
    if(menu==0){
        document.getElementById('mobile-drawer').style.display = "block";
        // document.querySelector('.btn-cta-primary').style.display = "none";
        menu++;
    }else{
        document.getElementById('mobile-drawer').style.display = "none";
        // document.querySelector('.btn-cta-primary').style.display = "block";
        menu--;
    }
}

function invalid(){
    alert("This feature is not present on this version or you are not permitted to access this resource from this site, Please wait until the new version release or contact us for permission");
}


