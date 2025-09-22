- # Contexto
Necesito crear un componente React que muestre la respuesta de un chatbot de análisis de datos con dos desplegables: "Razonamiento" y "Referencias".

## Estructura de datos que llega del backend
Cada mensaje del asistente tiene esta estructura:

```json
{
  "id": "message-id",
  "content": "Esta es la respuesta principal del AI que se muestra siempre",
  "metadata": {
    "reasoning": {
      "pandasai_explanation": "Explicación de cómo PandasAI procesó la consulta",
      "generate_code": "import pandas as pd\ndf = pd.read_csv('file.csv')\nresult = df.head(5)",
      "code_type": "python"
    },
    "references": {
      "citations": [
        {
          "row": 1,
          "column": "Total del pedido",
          "value": "45000",
          "context": "Pedido #12345"
        }
      ]
    }
  }
}
```

## Requerimientos del componente

### Diseño visual:
1. **Mensaje principal**: Mostrar siempre `content` en texto normal
2. **Dos botones desplegables**:
   - 📊 "Razonamiento"
   - 📚 "Referencias"

### Funcionalidad de "Razonamiento":
- Al hacer clic, mostrar desplegable con:
  - **Explicación**: `metadata.reasoning.pandasai_explanation`
  - **Código generado**: `metadata.reasoning.generate_code` (con syntax highlighting para el tipo `metadata.reasoning.code_type`)

### Funcionalidad de "Referencias":
- Al hacer clic, mostrar desplegable con:
  - Lista de `metadata.references.citations`
  - Cada citation mostrando: fila, columna, valor y contexto

### Estados:
- Solo mostrar los desplegables si existen los datos correspondientes
- Animación suave al abrir/cerrar
- Solo un desplegable abierto a la vez

## Tecnologías sugeridas:
- React con TypeScript
- Tailwind CSS para estilos
- React Syntax Highlighter para el código
- Framer Motion para animaciones (opcional)

## Estructura de componente esperada:
```tsx
interface MessageData {
  id: string;
  content: string;
  metadata: {
    reasoning?: {
      pandasai_explanation: string;
      generate_code: string;
      code_type: string;
    };
    references?: {
      citations: Array<{
        row: number;
        column: string;
        value: string;
        context: string;
      }>;
    };
  };
}

const ChatMessageWithDropdowns = ({ message }: { message: MessageData }) => {
  // Implementar aquí
};
```

## Ejemplo de uso:
El componente se usará así:
```tsx
<ChatMessageWithDropdowns message={messageFromBackend} />
```

Por favor, crea un componente React completo que implemente esta funcionalidad con un diseño limpio y moderno.