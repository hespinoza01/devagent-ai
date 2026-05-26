# Next Steps

## Prioridad inmediata (seguridad)
1. Corregir `applyModule` para aceptar solo módulos permitidos (`react-quality`, `dotnet-quality`) o regex estricta `^[a-zA-Z0-9_-]+$` + verificación de path dentro de `templates/template-v1/modules`.
2. Mover `ensureDir(targetPath)` dentro de comandos que sí escriben (`init`, `adopt`, `create-repo`, `sync`, `module add`).
3. Validar `owner` en `create-repo --github` con regex segura (`^[a-zA-Z0-9_.-]+$`).
4. Reemplazar `spawnSync("sh", ["-c", "chmod +x ... || true"])` por `spawnSync("chmod", ["+x", ...])`.
5. Cambiar `process.env.HOME || ""` por `os.homedir()` donde aplique.

## Pruebas requeridas
1. Añadir tests RED/GREEN para:
   - rechazo de `moduleName` traversal.
   - no creación de directorio en `help`/`doctor`/`validate` si ruta no existe.
   - validación de `owner` inválido.
2. Ejecutar:
   - `node --test test/cli.test.js test/postinstall.test.js`
   - `node --check src/cli.js src/postinstall.js bin/devagent.js scripts/postinstall.js`

## Criterio de cierre
- 0 findings HIGH/MEDIUM abiertos en revisión local.
- tests y lint en verde.
