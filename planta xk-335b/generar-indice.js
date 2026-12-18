const fs = require('fs');
const path = require('path');

const DIRECTORIO_BASE = path.join(__dirname, 'archivos');
const ARCHIVO_SALIDA = path.join(__dirname, 'datos.json');

function escanearDirectorio(dir, categoriaActual = 'General') {
    let resultados = [];
    if (!fs.existsSync(dir)) return resultados;

    const elementos = fs.readdirSync(dir, { withFileTypes: true });

    for (const item of elementos) {
        const rutaCompleta = path.join(dir, item.name);
        if (item.isDirectory()) {
            resultados = resultados.concat(escanearDirectorio(rutaCompleta, item.name));
        } else {
            const stats = fs.statSync(rutaCompleta);
            const extension = path.extname(item.name).toLowerCase().replace('.', '') || 'archivo';
            const rutaRelativa = path.relative(__dirname, rutaCompleta).replace(/\\/g, '/');

            resultados.push({
                nombre: item.name,
                categoria: categoriaActual,
                extension: extension.toUpperCase(),
                tamanoKB: (stats.size / 1024).toFixed(1),
                fecha: stats.mtime.toISOString().split('T')[0],
                ruta: rutaRelativa
            });
        }
    }
    return resultados;
}

const inventario = escanearDirectorio(DIRECTORIO_BASE);
fs.writeFileSync(ARCHIVO_SALIDA, JSON.stringify({
    actualizado: new Date().toISOString(),
    total: inventario.length,
    archivos: inventario
}, null, 2));

console.log(`Índice generado con éxito: ${inventario.length} archivos encontrados.`);
