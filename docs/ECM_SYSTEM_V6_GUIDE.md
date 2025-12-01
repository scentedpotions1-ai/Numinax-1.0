# 📋 Guía de Actualización ECM v6

## 🎯 Resumen del Sistema

**Arquitectura Completa:**
- **120 Day Pillars** → **1 CSV** → **120 JSON files** 
- **CSV**: `Constitution_Profile_v6.csv` (tabla maestra de lookups)
- **JSON**: 1 archivo por tipo ECM (ej: `gastrotonia.json`) con 6 modos cada uno
- **Generación automática**: Script convierte CSV → TypeScript lookup table

---

## 📊 Estructura del Sistema v6

### 1. CSV Master Table (`Constitution_Profile_v6.csv`)

**17 columnas totales:**

| Columna | Tipo | Descripción | Ejemplo |
|---------|------|-------------|---------|
| `Stem_Polarity` | String | Yang/Yin del Stem | Yang |
| `Stem_Element` | String | Elemento del Stem | Wood |
| `Stem_Char` | String | Carácter chino Stem | 甲 |
| `Branch_Polarity` | String | Yang/Yin del Branch | Yang |
| `Branch_Element` | String | Elemento del Branch | Water |
| `Branch_Char` | String | Carácter chino Branch | 子 |
| `Main_Hidden_Stem` | String | Stem oculto principal | 癸 |
| `Main_Hidden_Element` | String | Elemento del stem oculto | Water |
| `Dominant_Element` | String | Elemento dominante | Water |
| `Dominance_Mode` | String | Modo de dominancia | Mother-rooted |
| `Base_Polarity` | String | Polaridad base | Exhale/Hollow |
| `Final_Polarity` | String | Polaridad final | Inhale/Dense |
| `ECM_Type` | String | Tipo de constitución | Renotonia |
| **`Organ_Family`** 🆕 | String | Familia de órgano | Water |
| **`Element_Root`** 🆕 | String | Elemento raíz | Water |
| **`Fire_Subtype`** 🆕 | String | Subtipo de fuego | Water Fire |
| **`ECM_Mode`** 🆕 | String | Descriptor completo del modo | Mother-rooted Renotonia |

**Total: 120 filas** (10 stems × 12 branches)

---

### 2. JSON Profile Files

**Ubicación**: `/public/profiles/`

**Estructura de archivos:**
```
/public/profiles/
  gastrotonia.json         (Earth)
  pancreotonia.json        (Earth)
  cholecystonia.json       (Wood)
  hepatonia.json           (Wood)
  colonotonia.json         (Metal)
  pulmonotonia.json        (Metal)
  vesicotonia.json         (Water)
  renotonia.json           (Water)
```

**Estructura de cada JSON:**
```json
{
  "ecm_type_id": "gastrotonia",
  "modes": {
    "self_rooted": { /* Modo cuando el elemento es self-rooted */ },
    "mother_rooted": { /* Modo cuando hay mother-rooting */ },
    "wood_pressured": { /* Modo cuando Wood aplica presión */ },
    "fire_pressured": { /* Modo cuando Fire aplica presión */ },
    "water_pressured": { /* Modo cuando Water aplica presión */ },
    "metal_pressured": { /* Modo cuando Metal aplica presión */ }
  }
}
```

**Estructura de cada modo:**
```json
{
  "id": "gastrotonia.self_rooted",
  "ecm_type_id": "gastrotonia",
  "mode_type_id": "self_rooted",
  "tag": "Central Earth / Damp Earth",
  "one_liner": "You are warm, grounding Earth...",
  "summary_short": "Your Earth nature is strong...",
  "traits": {
    "core": ["trait 1", "trait 2", ...],
    "digestive": ["trait 1", "trait 2", ...],
    "emotion_spirit": ["trait 1", "trait 2", ...],
    "behavior": ["trait 1", "trait 2", ...]
  },
  "description_long": "Full detailed description..."
}
```

---

## 🔄 Proceso de Actualización

### Escenario 1: Actualizar Lógica de Lookup (CSV)

**Cuando:** Quieres cambiar cómo se mapean los Day Pillars a tipos ECM o modos.

**Pasos:**

1. **Edita el CSV:**
   ```
   supabase/Constitution_Profile_v6.csv
   ```

2. **Mantén el formato exacto:**
   - 17 columnas en el orden correcto
   - 120 filas (todas las combinaciones)
   - Sin filas vacías o duplicadas

3. **Regenera el TypeScript:**
   ```bash
   npm run generate:ecm-table
   ```
   
   Esto genera: `lib/ecmLookupTable.ts` (auto-generated)

4. **Verifica:**
   ```bash
   npm run build
   ```

5. **Commit:**
   ```bash
   git add supabase/Constitution_Profile_v6.csv
   git add lib/ecmLookupTable.ts
   git commit -m "Update ECM lookup logic v6"
   ```

---

### Escenario 2: Actualizar Perfiles de Usuario (JSON)

**Cuando:** Quieres cambiar el contenido que los usuarios ven (traits, descripciones, one-liners).

**Pasos:**

1. **Edita el JSON del tipo ECM:**
   ```
   public/profiles/gastrotonia.json
   ```

2. **Actualiza los modos que necesites:**
   - `self_rooted`
   - `mother_rooted`
   - `wood_pressured`
   - `fire_pressured`
   - `water_pressured`
   - `metal_pressured`

3. **Mantén la estructura:**
   - No cambies los nombres de las keys
   - Mantén el formato de arrays para traits
   - Verifica comillas dobles en JSON

4. **Test:**
   ```bash
   npm run dev
   ```
   
   Ve a `/calculator` y prueba un Day Pillar del tipo que editaste

5. **Commit:**
   ```bash
   git add public/profiles/gastrotonia.json
   git commit -m "Update Gastrotonia profile content"
   ```

---

### Escenario 3: Agregar Nuevos Campos

**Cuando:** Necesitas agregar nueva información a la tabla de lookup.

**Pasos:**

1. **Actualiza el CSV:**
   - Agrega nueva columna en `Constitution_Profile_v6.csv`
   - Llena los datos para las 120 filas

2. **Actualiza el generador:**
   - Edita `scripts/generateECMLookupTable.js`
   - Agrega la nueva columna en `CSVRow` interface
   - Agrega el campo en `ECMLookupEntry` interface
   - Actualiza la generación de entries

3. **Regenera:**
   ```bash
   npm run generate:ecm-table
   ```

4. **Actualiza tipos TypeScript:**
   - Edita `lib/ecmLookupTable.ts` si es necesario
   - Actualiza interfaces en adaptadores

5. **Build y test:**
   ```bash
   npm run build
   npm run dev
   ```

---

## 📦 Flujo Completo de Usuario

```
1. Usuario ingresa fecha/hora/lugar de nacimiento
        ↓
2. Sistema calcula BaZi → Day Pillar (Stem + Branch)
        ↓
3. lookupECMType(dayStemChar, dayBranchChar)
   - Busca en LOOKUP_TABLE (generada desde CSV)
   - Retorna: ecmType, organFamily, ecmMode, etc.
        ↓
4. Sistema determina el modo específico:
   - Si "Mother-rooted" → usa modes.mother_rooted
   - Si "Self-expressive/pressured Wood" → usa modes.wood_pressured
   - etc.
        ↓
5. Sistema carga JSON del tipo ECM:
   fetch('/profiles/{ecmType}.json')
        ↓
6. Sistema extrae el modo específico del JSON
        ↓
7. Usuario ve:
   - ECM Type (ej: Gastrotonia)
   - Mode Tag (ej: "Central Earth / Damp Earth")
   - One-liner
   - Summary
   - Traits (core, digestive, emotion_spirit, behavior)
   - Description long
```

---

## 🧪 Testing y Validación

### Test 1: Lookup Table

```typescript
// En la consola del navegador
import { lookupECMType } from '@/lib/ecmLookupTable';

// Test conocido: 戊寅 (Yang Earth + Yang Wood)
const result = lookupECMType('戊', '寅');
console.log(result);

// Expected:
// {
//   ecmType: 'Gastrotonia',
//   organFamily: 'Earth',
//   elementRoot: 'Earth',
//   ecmMode: 'Self-expressive/pressured Gastrotonia',
//   dominantElement: 'Earth',
//   dominanceMode: 'Self-expressive/pressured',
//   ...
// }
```

### Test 2: JSON Profile Loading

```typescript
// Test cargar perfil
const response = await fetch('/profiles/gastrotonia.json');
const profile = await response.json();

console.log(profile.modes.self_rooted.one_liner);
// Expected: "You are warm, grounding Earth..."
```

### Test 3: Cobertura Completa

```typescript
import { getTableStats } from '@/lib/ecmLookupTable';

const stats = getTableStats();
console.log(stats);

// Expected:
// {
//   totalEntries: 120,
//   ecmTypeCounts: { Gastrotonia: 15, Pancreotonia: 15, ... },
//   modeCounts: { 'Self-rooted': 40, 'Mother-rooted': 40, ... },
//   organFamilyCounts: { Wood: 24, Fire: 24, Earth: 24, ... },
//   fireSubtypeCount: 24
// }
```

---

## 🔧 Scripts Disponibles

```bash
# Regenerar lookup table desde CSV
npm run generate:ecm-table

# Desarrollo
npm run dev

# Build de producción
npm run build

# Iniciar servidor de producción
npm start
```

---

## ⚠️ Reglas Importantes

### ❌ NO HACER:

1. **NO edites `lib/ecmLookupTable.ts` manualmente** - se regenera automáticamente
2. **NO cambies el orden de columnas en el CSV** - el parser depende del orden
3. **NO uses `&& ` para commands en PowerShell** - usa `;` en su lugar
4. **NO cambies los nombres de las keys en los JSON** - el código depende de ellos

### ✅ SÍ HACER:

1. **Siempre haz backup del CSV** antes de cambios grandes
2. **Siempre regenera la tabla** después de editar el CSV
3. **Siempre verifica el build** después de regenerar
4. **Siempre prueba en dev** antes de hacer commit

---

## 🆘 Troubleshooting

### Error: "Expected 120 entries, got X"

**Causa:** Faltan o sobran filas en el CSV

**Solución:**
1. Abre el CSV en Excel
2. Verifica que tienes exactamente 120 filas de datos (más 1 header)
3. Busca filas vacías o duplicadas
4. Cada combinación de Stem (10) × Branch (12) debe aparecer exactamente una vez

---

### Error: "Invalid ECM_Type"

**Causa:** El valor en `ECM_Type` no es uno de los 8 válidos

**Solución:**
Los únicos valores válidos son:
- Gastrotonia
- Pancreotonia
- Cholecystonia
- Hepatonia
- Colonotonia
- Pulmonotonia
- Vesicotonia
- Renotonia

(Sin espacios, con mayúscula inicial)

---

### Error: "Cannot load profile JSON"

**Causa:** El archivo JSON no existe o tiene formato incorrecto

**Solución:**
1. Verifica que el archivo existe en `/public/profiles/{ecmType}.json`
2. Usa un validador de JSON online para verificar el formato
3. Asegúrate de que todas las comillas son dobles `"`
4. Verifica que todos los modos están presentes

---

### Build Falla con TypeScript Error

**Causa:** Tipos incompatibles después de regenerar

**Solución:**
1. Elimina el folder `.next`: `Remove-Item -Recurse -Force .next`
2. Regenera: `npm run generate:ecm-table`
3. Build: `npm run build`

---

## 📝 Checklist de Actualización

```markdown
### Actualizar CSV:
- [ ] Editar supabase/Constitution_Profile_v6.csv
- [ ] Verificar 120 filas
- [ ] Verificar no hay duplicados
- [ ] Ejecutar: npm run generate:ecm-table
- [ ] Verificar generación exitosa

### Actualizar JSON Profiles:
- [ ] Editar public/profiles/{ecm_type}.json
- [ ] Validar formato JSON
- [ ] Verificar 6 modos presentes
- [ ] Test manual en /calculator

### Verificación:
- [ ] npm run build (sin errores)
- [ ] npm run dev
- [ ] Test con 3-5 Day Pillars conocidos
- [ ] Verificar console logs muestran nuevos campos

### Deploy:
- [ ] git add files
- [ ] git commit con mensaje descriptivo
- [ ] git push
- [ ] Verificar en producción
```

---

## 📚 Ejemplos

### Ejemplo 1: Cambiar un ECM Type

**Antes (CSV):**
```csv
...,戊,Yang,Wood,寅,...,Gastrotonia,...
```

**Después (CSV):**
```csv
...,戊,Yang,Wood,寅,...,Pancreotonia,...
```

**Regenerar:**
```bash
npm run generate:ecm-table
npm run build
```

---

### Ejemplo 2: Actualizar Descripción de Usuario

**Archivo:** `public/profiles/gastrotonia.json`

**Cambiar:**
```json
{
  "modes": {
    "self_rooted": {
      "one_liner": "NUEVA DESCRIPCIÓN AQUÍ",
      ...
    }
  }
}
```

**No requiere regeneración** - solo commit del JSON

---

## 🎯 Flujo de Trabajo Recomendado

### Para Cambios Menores (Texto/Descripciones):
1. Edita JSON directamente
2. Test en dev
3. Commit y push

### Para Cambios Mayores (Lógica/Mappings):
1. Edita CSV en Excel
2. Exporta como CSV
3. `npm run generate:ecm-table`
4. `npm run build`
5. Test completo
6. Commit ambos: CSV + ecmLookupTable.ts

### Para Nuevas Features:
1. Diseña nueva columna/campo
2. Actualiza CSV
3. Actualiza scripts/generateECMLookupTable.js
4. Actualiza tipos TypeScript
5. Actualiza componentes UI
6. Test completo
7. Documenta cambios

---

**Última actualización:** 2025-11-30  
**Versión sistema:** v6  
**Total Day Pillars:** 120  
**Total ECM Types:** 8  
**Total Modes per Type:** 6
