
# 🧑‍🍳 Receta IA - Asistente Gourmet Inteligente

Receta IA es una aplicación moderna diseñada para optimizar tu cocina mediante Inteligencia Artificial (Google Gemini API). Planifica tus comidas, gestiona tu despensa y ahorra dinero comparando precios en tiempo real.

## 🚀 Características principales

- **Chef AI (Gemini 3)**: Genera recetas personalizadas basadas en tus gustos o ingredientes disponibles.
- **Despensa Inteligente**: Control de inventario automático desde tickets escaneados con alertas de caducidad.
- **Planificador Semanal Histórico**: Organiza tu dieta desde enero de 2026 en adelante.
- **Comparador de Precios**: Encuentra la opción más barata entre Mercadona, Carrefour y Lidl.
- **Escáner IA**: Digitaliza tickets de compra y añade productos a la despensa automáticamente.

## 🛠️ Instalación y Desarrollo Local

1. Clona el repositorio:
   ```bash
   git clone https://github.com/tu-usuario/receta-ia.git
   ```

2. Instala las dependencias:
   ```bash
   npm install
   ```

3. Configura tu API Key de Gemini:
   Crea un archivo `.env` en la raíz del proyecto:
   ```env
   API_KEY=tu_api_key_de_google_ai_studio
   ```

4. Inicia el servidor de desarrollo:
   ```bash
   npm run dev
   ```

## 🌐 Despliegue en Vercel

Esta aplicación está lista para ser desplegada en **Vercel** con un solo clic.

1. Sube tu código a un repositorio de GitHub.
2. En el panel de Vercel, selecciona "New Project" e importa tu repositorio.
3. **IMPORTANTE**: En la sección de "Environment Variables", añade la variable `API_KEY` con tu clave de Google Gemini.
4. Haz clic en "Deploy". Vercel detectará automáticamente que es un proyecto Vite.

---
Desarrollado con ❤️ para amantes de la cocina y la tecnología.
