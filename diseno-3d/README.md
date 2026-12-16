# Configurador 3D de Cartelería Comercial (MVP)

Webapp ultra liviana y minimalista de estética CAD / técnica para la configuración en tiempo real de cartelería comercial y generación inmediata de solicitudes de cotización preformateadas hacia WhatsApp.

Diseñada especialmente para ser accedida por clientes desde códigos QR (en folletos, local comercial o presupuestos) o enlaces directos de WhatsApp.

---

## 🚀 Características Principales

1. **Visor 3D Paramétrico en Tiempo Real (Three.js)**:
   - Modificación fluida de dimensiones: **Ancho (50 a 400 cm)**, **Alto (30 a 150 cm)** y **Espesor / Fondo (5 a 25 cm)**.
   - Cálculo instantáneo de superficie en metros cuadrados ($m^2$).
   - Cotas métricas visuales en 3D y en el HUD superior.
   - Líneas de aristas sutiles CAD sobre chasis metálico.

2. **Simulación de Iluminación LED**:
   - Interruptor ON/OFF para módulos LED High-Output.
   - En **ON**: Material frontal difusor emisivo y punto de luz interior que proyecta resplandor realista contra la pared de montaje arquitectónica.
   - Conmutador de entorno: **Estudio Nocturno** (para apreciar el backlight en la oscuridad) y **Estudio Diurno**.

3. **Formatos y Estructuras Disponibles**:
   - **Caja Backlight**: Acrílico difusor blanco con iluminación LED interna.
   - **Bandeja Alucobond**: Chapa de aluminio compuesto con calado y relieve acrílico.
   - **Letras Corpóreas**: Bloques 3D montados sobre bastidor metálico.
   - **Lona Frontlight**: Estructura perimetral tensada con brazos reflectores.

4. **Acabados de Perfilería**:
   - Negro Industrial Anodizado
   - Aluminio Natural Cepillado
   - Blanco Tráfico RAL 9016
   - Cobre / Óxido Arquitectónico

5. **Cierre de Venta y Cotización por WhatsApp**:
   - Generación instantánea de enlace `https://wa.me/{numero}?text={mensaje}`.
   - Envía un mensaje estructurado y ordenado con todas las especificaciones técnicas seleccionadas (medidas, tipo, superficie, iluminación y código de referencia único).
   - El número de destino puede editarse directamente en el panel inferior o fijarse en `app.js`.

---

## 🛠️ Cómo Ejecutar Localmente

Al ser una aplicación web estática pura (HTML5, CSS3 y Vanilla JavaScript con Three.js vía CDN), no requiere instalar Node.js ni pasos de compilación complejos (`npm build`).

### Opción A: Abrir con cualquier servidor local (Recomendado)
Con Python:
```bash
python -m http.server 8000
```
Luego abrir `http://localhost:8000` en tu navegador.

Con Node (si tienes `npx`):
```bash
npx serve .
```

### Opción B: Abrir directamente
Puedes hacer doble clic en `index.html` en tu explorador de archivos.

---

## 📱 Configuración del Número de WhatsApp Predeterminado

En [app.js](file:///c:/antigravity/SG/app.js) o en [index.html](file:///c:/antigravity/SG/index.html), busca la variable:
```javascript
const signConfig = {
  ...
  targetPhone: '+5491100000000' // Reemplaza por el número de tu empresa (con código de país sin espacios ni guiones)
};
```
