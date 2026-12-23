# S-003 · Elementos privados de referencia

**Estado:** implementada. Es el ejemplo a copiar y después retirar: [cómo quitarlo](../DEVELOPMENT.md#quitar-la-feature-de-ejemplo).

## Problema
La plantilla necesita una capacidad completa que muestre cómo se resuelven persistencia, permisos por dueño, API, formulario y pruebas. Es una lista privada de elementos con título y descripción, sin significado de negocio.

## Reglas
1. Cada persona crea, lista, consulta, edita y borra solo sus elementos. El dueño es el usuario de la sesión, nunca un dato enviado por el cliente.
2. Un elemento ajeno y uno inexistente responden el mismo 404.
3. `title` es obligatorio, sin espacios sobrantes, de 1 a 120 caracteres. `description` admite vacío y hasta 2000. Se aceptan títulos repetidos. Un campo desconocido en el body es un 400.
4. Editar conserva `id`, dueño y `createdAt`. Ante dos ediciones simultáneas gana la última. Borrar dos veces devuelve 404 la segunda.
5. El listado se pagina desde 0, con `size` de 1 a 100 y 20 por defecto, ordenado por `createdAt` e `id` descendentes. Una página fuera de rango viene vacía con el total real.

## Contrato
Representación: `{"id","title","description","createdAt","updatedAt"}`. No expone al dueño.

| Método y ruta | Respuesta |
|---|---|
| GET `/api/v1/reference-items?page&size` | 200 `{"content","page","size","totalElements","totalPages"}` |
| GET `/api/v1/reference-items/{id}` | 200 o 404 |
| POST `/api/v1/reference-items` | 201 con `Location` |
| PUT `/api/v1/reference-items/{id}` | 200 o 404; no crea |
| DELETE `/api/v1/reference-items/{id}` | 204 o 404 |

Validación: 400 con `errors[{field,message}]`. Sin sesión: 401. Sin CSRF en una mutación: 403.

## Pantalla
`/reference` muestra lista paginada, formulario de alta y edición y confirmación de borrado. Resuelve cargando, vacío, validación junto al campo, error con reintento, elemento retirado y sin sesión. Una respuesta que llega después de cambiar de persona no aparece en la sesión nueva. Se usa con teclado y a 375 px sin desborde.

## Datos
`V2__create_reference_item.sql` crea la tabla con clave foránea a `app_user`, constraints de longitud y el índice `(owner_id, created_at DESC, id DESC)`.

## Criterios de aceptación

| ID | Criterio | Prueba |
|---|---|---|
| AC-01 | La migración funciona desde una base vacía y desde una con usuarios | `ReferenceItemMigrationIT` |
| AC-02 | El CRUD cumple estados, fechas, validación y conteos | `ReferenceItemServiceTest`, `ReferenceItemControllerTest`, `ReferenceItemIT` |
| AC-03 | B no lista, lee, edita ni borra lo de A | `ReferenceItemRepositoryIT`, `ReferenceItemIT`, `reference.spec.ts` |
| AC-04 | Sin sesión o sin CSRF se deniega; enviar un dueño en el body no lo cambia | `SecurityConfigTest`, `ReferenceItemIT` |
| AC-05 | La pantalla resuelve todos sus estados, con foco y teclado | `ReferencePage.test.tsx`, `ReferenceItemForm.test.tsx` |
| AC-06 | Una mutación en vuelo no filtra datos entre sesiones | `ReferenceSession.test.tsx` |

## Fuera de alcance
Roles, búsqueda, adjuntos y borrado lógico.
