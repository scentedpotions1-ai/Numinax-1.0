# 🚀 Quick Start: Actualizar ECM System v6

## ¿Qué es esto?

Un sistema que:
- ✅ Lee 1 CSV con 120 Day Pillars
- ✅ Genera automáticamente código TypeScript
- ✅ Se conecta a 8 archivos JSON con perfiles de usuario
- ✅ **TODO es actualizable sin tocar código manualmente**

---

## 📋 Dos Archivos Principales

### 1. **CSV** = Lógica de Mapping
`supabase/Constitution_Profile_v6.csv`
- 120 filas (10 stems × 12 branches)
- Define: Day Pillar → ECM Type + Mode
- **Editas aquí si quieres cambiar la lógica**

### 2. **JSON** = Contenido para Usuario  
`public/profiles/{ecm_type}.json`
- 8 archivos (uno por cada tipo)
- Define: Textos, descripciones, traits
- **Editas aquí si quieres cambiar lo que ve el usuario**

---

## 🔄 Flujo Rápido

### Cambiar Lógica (quién es qué tipo):

```bash
# 1. Edita CSV en Excel
# 2. Guarda como CSV
# 3. Ejecuta:
npm run generate:ecm-table

# 4. Verifica:
npm run build
```

### Cambiar Contenido (lo que ve el usuario):

```bash
# 1. Edita JSON en editor de texto
# 2. No necesitas regenerar nada
# 3. Solo commit el JSON
```

---

## 🎯 Ejemplos Prácticos

### Ejemplo 1: Cambiar 戊寅 de Gastrotonia a Pancreotonia

1. Abre: `supabase/Constitution_Profile_v6.csv`
2. Busca fila con: `戊` y `寅`
3. Cambia columna `ECM_Type` de `Gastrotonia` a `Pancreotonia`
4. Guarda
5. Run: `npm run generate:ecm-table`
6. Done ✅

---

### Ejemplo 2: Cambiar el one-liner de Gastrotonia

1. Abre: `public/profiles/gastrotonia.json`
2. Busca: `"self_rooted": { "one_liner": "..."`
3. Edita el texto
4. Guarda
5. Done ✅ (no requiere regeneración)

---

## 📊 Arquitectura Visual

```
Birth Date/Time/Place
        ↓
    BaZi Chart
        ↓
   Day Pillar (戊寅)
        ↓
┌─────────────────────┐
│   CSV LOOKUP        │  ← Editas para cambiar lógica
│  Constitution_      │
│  Profile_v6.csv     │
└─────────────────────┘
        ↓
  ECM Type + Mode
  (Gastrotonia, self_rooted)
        ↓
┌─────────────────────┐
│   JSON PROFILE      │  ← Editas para cambiar contenido
│  gastrotonia.json   │
└─────────────────────┘
        ↓
   User sees:
   - One-liner
   - Summary
   - Traits
   - Full description
```

---

## ⚡ Comandos Esenciales

```bash
# Regenerar tabla desde CSV
npm run generate:ecm-table

# Test local
npm run dev

# Build de producción
npm run build
```

---

## ⚠️ Reglas de Oro

1. **NUNCA edites** `lib/ecmLookupTable.ts` manualmente
2. **SIEMPRE regenera** después de cambiar el CSV
3. **SIEMPRE verifica build** antes de hacer commit
4. **Haz backup** antes de cambios grandes

---

## 🆘 Si Algo Sale Mal

```bash
# Reset completo:
Remove-Item -Recurse -Force .next
npm run generate:ecm-table
npm run build
```

---

## 📚 Documentación Completa

Ver: `docs/ECM_SYSTEM_V6_GUIDE.md` para guía detallada

---

**Versión:** v6  
**Última actualización:** 2025-11-30
