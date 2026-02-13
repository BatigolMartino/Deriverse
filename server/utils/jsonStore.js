import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Vercel /tmp fallback for serverless environments
const maximizePersistence = (relativePath) => {
    return process.env.VERCEL
        ? path.join('/tmp', path.basename(relativePath))
        : path.join(__dirname, '../data', relativePath);
};

export class JsonStore {
    constructor(filename, defaultData) {
        this.path = maximizePersistence(filename);
        this.defaultData = defaultData;
        this.ensureFile();
    }

    ensureFile() {
        if (!fs.existsSync(this.path)) {
            // Try to load initial data from local project if available (seeding)
            try {
                const seedPath = path.join(__dirname, '../data', path.basename(this.path));
                if (fs.existsSync(seedPath)) {
                    const seedData = fs.readFileSync(seedPath, 'utf8');
                    fs.writeFileSync(this.path, seedData);
                    return;
                }
            } catch (e) {
                console.warn('Seed load failed, employing default data');
            }
            this.write(this.defaultData);
        }
    }

    read() {
        try {
            const data = fs.readFileSync(this.path, 'utf8');
            return JSON.parse(data);
        } catch (error) {
            console.error(`Error reading ${this.path}:`, error);
            return this.defaultData;
        }
    }

    write(data) {
        try {
            fs.writeFileSync(this.path, JSON.stringify(data, null, 4));
            return true;
        } catch (error) {
            console.error(`Error writing ${this.path}:`, error);
            return false;
        }
    }
}
