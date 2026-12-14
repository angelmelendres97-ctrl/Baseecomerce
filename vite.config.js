import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { componentTagger } from "lovable-tagger";
export default defineConfig(function (_a) {
    var mode = _a.mode;
    return ({
        server: {
            host: "::",
            port: 8080,
            // La API (NestJS, carpeta api/) corre aparte en el puerto 3001
            proxy: {
                "/api": { target: "http://127.0.0.1:3001", changeOrigin: false },
            },
        },
        plugins: [
            react(),
            mode === "development" && componentTagger(),
        ].filter(Boolean),
        resolve: {
            alias: {
                "@": path.resolve(__dirname, "./src"),
            },
        },
    });
});
