# ECM Profile JSON Files

Este folder contiene los 8 archivos JSON con los perfiles completos de cada tipo de constitución ECM.

## 📁 Estructura

```
/public/profiles/
  ├── gastrotonia.json       (Earth - Hollow)
  ├── pancreotonia.json      (Earth - Dense)
  ├── cholecystonia.json     (Wood - Hollow)
  ├── hepatonia.json         (Wood - Dense)
  ├── colonotonia.json       (Metal - Hollow)
  ├── pulmonotonia.json      (Metal - Dense)
  ├── vesicotonia.json       (Water - Hollow)
  └── renotonia.json         (Water - Dense)
```

## 🎯 ¿Para qué sirven estos archivos?

Cada archivo contiene **6 modos** del mismo tipo ECM:
1. `self_rooted` - Cuando el elemento es auto-enraizado
2. `mother_rooted` - Cuando hay mother-rooting
3. `wood_pressured` - Cuando Wood aplica presión
4. `fire_pressured` - Cuando Fire aplica presión  
5. `water_pressured` - Cuando Water aplica presión
6. `metal_pressured` - Cuando Metal aplica presión

## 📝 Formato de cada JSON

```json
{
  "ecm_type_id": "gastrotonia",
  "modes": {
    "self_rooted": {
      "id": "gastrotonia.self_rooted",
      "ecm_type_id": "gastrotonia",
      "mode_type_id": "self_rooted",
      "tag": "Central Earth / Damp Earth",
      "one_liner": "You are warm, grounding Earth – steady, comforting...",
      "summary_short": "Your Earth nature is strong and centered...",
      "traits": {
        "core": [
          "You are naturally warm, welcoming, and grounding.",
          "You have a strong desire for routine, food rhythm..."
        ],
        "digestive": [
          "You have a strong appetite.",
          "Your digestion is slower..."
        ],
        "emotion_spirit": [
          "Your element, Earth, governs worry.",
          "You worry gently and continuously..."
        ],
        "behavior": [
          "You tend to be supportive, dependable...",
          "You are slow to anger and slow to move..."
        ]
      },
      "description_long": "You are the warm kitchen of the body..."
    },
    "mother_rooted": { ... },
    "wood_pressured": { ... },
    "fire_pressured": { ... },
    "water_pressured": { ... },
    "metal_pressured": { ... }
  }
}
```

## 🔄 ¿Cómo se usan?

1. Sistema calcula Day Pillar del usuario (ej: 戊寅)
2. Lookup table determina: ECM Type = Gastrotonia, Mode = self_rooted
3. Sistema carga: `/profiles/gastrotonia.json`
4. Sistema extrae: `modes.self_rooted`
5. Usuario ve el contenido de ese modo

## ✏️ Cómo Editar

### Para actualizar el contenido que ve el usuario:

1. **Abre el archivo JSON del tipo ECM** (ej: `gastrotonia.json`)
2. **Edita el modo que necesites** (ej: `modes.self_rooted`)
3. **Puedes cambiar:**
   - `tag` - Tag corto del modo
   - `one_liner` - Descripción de una línea
   - `summary_short` - Resumen corto
   - `traits.core` - Lista de traits core
   - `traits.digestive` - Lista de traits digestivos
   - `traits.emotion_spirit` - Lista de traits emocionales
   - `traits.behavior` - Lista de traits comportamentales
   - `description_long` - Descripción larga completa

4. **Guarda el archivo**
5. **No necesitas regenerar nada** - los cambios se ven inmediatamente en dev/production

### Validación

Usa un validador JSON online para asegurarte de que el formato es correcto:
- https://jsonlint.com/
- Verifica comillas dobles `"`
- Verifica comas al final de cada propiedad (excepto la última)

## 🆘 Troubleshooting

### Error: "Failed to load profile"

**Causa:** El archivo JSON no existe o tiene un nombre incorrecto

**Solución:**
- Verifica que el nombre del archivo es exactamente `{ecmType}.json` (minúsculas)
- Ejemplo: `gastrotonia.json` NO `Gastrotonia.json`

### Error: "JSON parse error"

**Causa:** Formato JSON inválido

**Solución:**
1. Copia el contenido del archivo
2. Pégalo en https://jsonlint.com/
3. Corrige los errores que muestre
4. Guarda el archivo corregido

### Modo no se muestra

**Causa:** El nombre del modo en el JSON no coincide con lo que busca el código

**Solución:**
Los nombres de modo DEBEN ser exactamente:
- `self_rooted`
- `mother_rooted`
- `wood_pressured`
- `fire_pressured`
- `water_pressured`
- `metal_pressured`

(con guión bajo `_`, no guión `-`)

## 📋 Checklist de Actualización

```markdown
- [ ] Identificar qué tipo ECM editar (ej: Gastrotonia)
- [ ] Abrir el archivo JSON correspondiente
- [ ] Editar el/los modo(s) necesario(s)
- [ ] Validar JSON en jsonlint.com
- [ ] Guardar archivo
- [ ] Test en http://localhost:3000/calculator
- [ ] Commit cambios
- [ ] Push a repositorio
```

## 🔗 Ver También

- `docs/ECM_SYSTEM_V6_GUIDE.md` - Guía completa del sistema
- `docs/QUICK_START.md` - Quick start guide
- `supabase/Constitution_Profile_v6.csv` - Master lookup table

---

**Nota:** Estos archivos JSON son independientes del CSV. El CSV define **quién** es cada tipo, estos JSON definen **qué** ve cada tipo.
