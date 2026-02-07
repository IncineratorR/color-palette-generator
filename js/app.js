// Color Palette Generator

class ColorPaletteGenerator {
    constructor() {
        this.colors = [];
        this.locked = [];
        this.history = [];
        this.saved = JSON.parse(localStorage.getItem('saved-palettes')) || [];
        this.init();
    }

    init() {
        document.getElementById('generateBtn').addEventListener('click', () => this.generate());
        document.getElementById('savePaletteBtn').addEventListener('click', () => this.savePalette());
        document.getElementById('undoBtn').addEventListener('click', () => this.undo());

        document.querySelectorAll('.export-btn').forEach(btn => {
            btn.addEventListener('click', () => this.exportPalette(btn.dataset.format));
        });

        document.getElementById('exportOutput').addEventListener('click', () => {
            navigator.clipboard.writeText(document.getElementById('exportOutput').textContent);
            this.showToast('📋 Copied!');
        });

        // Spacebar to generate
        document.addEventListener('keydown', (e) => {
            if (e.code === 'Space' && e.target.tagName !== 'INPUT' && e.target.tagName !== 'TEXTAREA') {
                e.preventDefault();
                this.generate();
            }
        });

        this.generate();
        this.renderSaved();
    }

    generate() {
        const count = parseInt(document.getElementById('colorCount').value) || 5;
        const harmony = document.getElementById('harmonyType').value;

        // Save to history for undo
        if (this.colors.length > 0) {
            this.history.push([...this.colors]);
            if (this.history.length > 20) this.history.shift();
        }

        // Ensure locked array matches count
        while (this.locked.length < count) this.locked.push(false);
        this.locked = this.locked.slice(0, count);

        const newColors = this.generateHarmony(harmony, count);

        this.colors = newColors.map((c, i) => this.locked[i] ? this.colors[i] : c);
        this.render();
    }

    generateHarmony(type, count) {
        switch (type) {
            case 'analogous': return this.genAnalogous(count);
            case 'complementary': return this.genComplementary(count);
            case 'triadic': return this.genTriadic(count);
            case 'split-complementary': return this.genSplitComplementary(count);
            case 'monochromatic': return this.genMonochromatic(count);
            case 'warm': return this.genWarm(count);
            case 'cool': return this.genCool(count);
            case 'pastel': return this.genPastel(count);
            case 'dark': return this.genDark(count);
            default: return this.genRandom(count);
        }
    }

    genRandom(count) {
        return Array.from({ length: count }, () => this.randomHSL());
    }

    genAnalogous(count) {
        const base = Math.random() * 360;
        const s = 60 + Math.random() * 30;
        const l = 45 + Math.random() * 25;
        return Array.from({ length: count }, (_, i) => {
            const h = (base + (i - Math.floor(count / 2)) * 25) % 360;
            return this.hslToHex((h + 360) % 360, s + Math.random() * 10, l + Math.random() * 10);
        });
    }

    genComplementary(count) {
        const base = Math.random() * 360;
        const s = 65 + Math.random() * 25;
        return Array.from({ length: count }, (_, i) => {
            const h = i < count / 2 ? base + i * 10 : (base + 180 + (i - Math.floor(count / 2)) * 10) % 360;
            return this.hslToHex(h % 360, s, 40 + Math.random() * 30);
        });
    }

    genTriadic(count) {
        const base = Math.random() * 360;
        return Array.from({ length: count }, (_, i) => {
            const h = (base + (i * 120 / Math.ceil(count / 3)) + Math.random() * 20) % 360;
            return this.hslToHex(h, 60 + Math.random() * 30, 45 + Math.random() * 25);
        });
    }

    genSplitComplementary(count) {
        const base = Math.random() * 360;
        return Array.from({ length: count }, (_, i) => {
            let h;
            if (i === 0) h = base;
            else if (i % 2 === 1) h = (base + 150 + Math.random() * 20) % 360;
            else h = (base + 210 + Math.random() * 20) % 360;
            return this.hslToHex(h, 60 + Math.random() * 30, 45 + Math.random() * 25);
        });
    }

    genMonochromatic(count) {
        const h = Math.random() * 360;
        const s = 50 + Math.random() * 40;
        return Array.from({ length: count }, (_, i) => {
            const l = 20 + (i * 60 / (count - 1));
            return this.hslToHex(h, s + Math.random() * 10, l);
        });
    }

    genWarm(count) {
        return Array.from({ length: count }, () => {
            const h = Math.random() * 60 - 10; // -10 to 50
            return this.hslToHex((h + 360) % 360, 60 + Math.random() * 35, 40 + Math.random() * 35);
        });
    }

    genCool(count) {
        return Array.from({ length: count }, () => {
            const h = 180 + Math.random() * 100; // 180 to 280
            return this.hslToHex(h % 360, 50 + Math.random() * 40, 40 + Math.random() * 35);
        });
    }

    genPastel(count) {
        return Array.from({ length: count }, () => {
            const h = Math.random() * 360;
            return this.hslToHex(h, 40 + Math.random() * 30, 75 + Math.random() * 15);
        });
    }

    genDark(count) {
        return Array.from({ length: count }, () => {
            const h = Math.random() * 360;
            return this.hslToHex(h, 40 + Math.random() * 50, 15 + Math.random() * 25);
        });
    }

    randomHSL() {
        return this.hslToHex(Math.random() * 360, 50 + Math.random() * 45, 35 + Math.random() * 40);
    }

    hslToHex(h, s, l) {
        s /= 100;
        l /= 100;
        const k = n => (n + h / 30) % 12;
        const a = s * Math.min(l, 1 - l);
        const f = n => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
        const toHex = x => Math.round(x * 255).toString(16).padStart(2, '0');
        return `#${toHex(f(0))}${toHex(f(8))}${toHex(f(4))}`;
    }

    hexToRGB(hex) {
        const r = parseInt(hex.slice(1, 3), 16);
        const g = parseInt(hex.slice(3, 5), 16);
        const b = parseInt(hex.slice(5, 7), 16);
        return { r, g, b };
    }

    hexToHSL(hex) {
        let { r, g, b } = this.hexToRGB(hex);
        r /= 255; g /= 255; b /= 255;
        const max = Math.max(r, g, b), min = Math.min(r, g, b);
        let h, s, l = (max + min) / 2;
        if (max === min) { h = s = 0; }
        else {
            const d = max - min;
            s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
            switch (max) {
                case r: h = ((g - b) / d + (g < b ? 6 : 0)) / 6; break;
                case g: h = ((b - r) / d + 2) / 6; break;
                case b: h = ((r - g) / d + 4) / 6; break;
            }
        }
        return { h: Math.round(h * 360), s: Math.round(s * 100), l: Math.round(l * 100) };
    }

    getContrastColor(hex) {
        const { r, g, b } = this.hexToRGB(hex);
        const lum = (0.299 * r + 0.587 * g + 0.114 * b);
        return lum > 128 ? '#000000' : '#ffffff';
    }

    render() {
        this.renderPalette();
        this.renderDetails();
    }

    renderPalette() {
        const container = document.getElementById('paletteContainer');
        container.innerHTML = this.colors.map((color, i) => {
            const textColor = this.getContrastColor(color);
            return `
                <div class="palette-color ${this.locked[i] ? 'locked' : ''}" 
                     style="background:${color};color:${textColor}"
                     onclick="app.toggleLock(${i})">
                    <div class="color-hex" onclick="event.stopPropagation();app.copyColor('${color}')">${color.toUpperCase()}</div>
                    <div class="lock-indicator">${this.locked[i] ? '🔒 Locked' : 'Click to lock'}</div>
                </div>
            `;
        }).join('');
    }

    renderDetails() {
        const container = document.getElementById('colorDetails');
        container.innerHTML = this.colors.map(color => {
            const rgb = this.hexToRGB(color);
            const hsl = this.hexToHSL(color);
            return `
                <div class="color-detail-card">
                    <div class="color-swatch" style="background:${color}"></div>
                    <div class="color-info">
                        <span>HEX <strong>${color.toUpperCase()}</strong></span>
                        <span>RGB <strong>${rgb.r}, ${rgb.g}, ${rgb.b}</strong></span>
                        <span>HSL <strong>${hsl.h}°, ${hsl.s}%, ${hsl.l}%</strong></span>
                    </div>
                </div>
            `;
        }).join('');
    }

    toggleLock(index) {
        this.locked[index] = !this.locked[index];
        this.renderPalette();
    }

    copyColor(hex) {
        navigator.clipboard.writeText(hex);
        this.showToast(`📋 Copied ${hex}`);
    }

    undo() {
        if (this.history.length === 0) return;
        this.colors = this.history.pop();
        this.locked = this.colors.map(() => false);
        this.render();
    }

    savePalette() {
        this.saved.push({
            id: Date.now(),
            colors: [...this.colors],
            date: new Date().toISOString(),
        });
        localStorage.setItem('saved-palettes', JSON.stringify(this.saved));
        this.renderSaved();
        this.showToast('💾 Palette saved!');
    }

    deleteSaved(id) {
        this.saved = this.saved.filter(p => p.id !== id);
        localStorage.setItem('saved-palettes', JSON.stringify(this.saved));
        this.renderSaved();
    }

    loadSaved(id) {
        const palette = this.saved.find(p => p.id === id);
        if (!palette) return;
        this.colors = [...palette.colors];
        this.locked = this.colors.map(() => false);
        document.getElementById('colorCount').value = this.colors.length;
        this.render();
    }

    renderSaved() {
        const container = document.getElementById('savedPalettes');
        if (this.saved.length === 0) {
            container.innerHTML = '<div style="color:var(--text-muted);font-size:14px;text-align:center;padding:16px;">No saved palettes yet</div>';
            return;
        }
        container.innerHTML = this.saved.map(p => `
            <div class="saved-palette">
                <div class="saved-colors" onclick="app.loadSaved(${p.id})">
                    ${p.colors.map(c => `<div class="saved-color" style="background:${c}"></div>`).join('')}
                </div>
                <div class="saved-actions">
                    <button class="saved-action" onclick="app.loadSaved(${p.id})">📥</button>
                    <button class="saved-action" onclick="app.deleteSaved(${p.id})">🗑️</button>
                </div>
            </div>
        `).join('');
    }

    exportPalette(format) {
        let output = '';
        const names = ['primary', 'secondary', 'accent', 'highlight', 'muted', 'dark', 'light', 'info', 'success', 'warning'];

        switch (format) {
            case 'css':
                output = ':root {\n' + this.colors.map((c, i) => `  --color-${names[i] || `c${i+1}`}: ${c};`).join('\n') + '\n}';
                break;
            case 'scss':
                output = this.colors.map((c, i) => `$color-${names[i] || `c${i+1}`}: ${c};`).join('\n');
                break;
            case 'tailwind':
                output = `module.exports = {\n  theme: {\n    extend: {\n      colors: {\n` +
                    this.colors.map((c, i) => `        '${names[i] || `c${i+1}`}': '${c}',`).join('\n') +
                    `\n      }\n    }\n  }\n}`;
                break;
            case 'json':
                const obj = {};
                this.colors.forEach((c, i) => { obj[names[i] || `color${i+1}`] = c; });
                output = JSON.stringify(obj, null, 2);
                break;
        }

        const el = document.getElementById('exportOutput');
        el.textContent = output;
        el.style.display = 'block';
        this.showToast('Click the code block to copy!');
    }

    showToast(msg) {
        const toast = document.getElementById('toast');
        toast.textContent = msg;
        toast.classList.add('show');
        setTimeout(() => toast.classList.remove('show'), 2000);
    }
}

let app;
document.addEventListener('DOMContentLoaded', () => { app = new ColorPaletteGenerator(); });
