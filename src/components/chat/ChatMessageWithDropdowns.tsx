'use client';

import { useState } from 'react';
import { ChevronDownIcon, ChevronUpIcon } from '@heroicons/react/24/outline';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { tomorrow } from 'react-syntax-highlighter/dist/esm/styles/prism';
import { Message } from '@/lib/types';

interface ChatMessageWithDropdownsProps {
  message: Message;
}

// Componente para mostrar el contenido principal del mensaje
const MessageContent = ({ message, metadata, chatApiResponse }: { message: Message; metadata: any; chatApiResponse: any }) => {
  const isChartResponse = chatApiResponse?.response_type === 'chart';
  const chartImageUrl = isChartResponse ? chatApiResponse?.content?.public_url : null;

  // Detectar URLs de Cloudinary en el contenido del mensaje
  const cloudinaryRegex = /https:\/\/res\.cloudinary\.com\/[^\s]+\.(png|jpg|jpeg|gif)/gi;
  const imageUrls = message.content?.match(cloudinaryRegex) || [];

  if (isChartResponse && chartImageUrl) {
    return (
      <div className="space-y-3">
        {chatApiResponse?.content?.description && (
          <div className="text-sm leading-relaxed">
            {chatApiResponse.content.description}
          </div>
        )}
        <div className="mt-3">
          <img
            src={chartImageUrl}
            alt={chatApiResponse?.content?.description || 'Gráfica generada'}
            className="max-w-full h-auto rounded-lg border border-gray-300 shadow-sm"
            style={{ maxHeight: '500px' }}
          />
          <div className="mt-2 text-xs text-gray-500 text-center">
            {chatApiResponse?.content?.filename} • {chatApiResponse?.content?.width}x{chatApiResponse?.content?.height}
          </div>
        </div>
      </div>
    );
  }

  // Si hay URLs de imágenes de Cloudinary en el contenido
  if (imageUrls.length > 0) {
    return (
      <div className="space-y-3">
        {/* Mostrar texto sin las URLs de imágenes */}
        {message.content && (
          <div className="text-sm leading-relaxed">
            {message.content.replace(cloudinaryRegex, '').trim()}
          </div>
        )}

        {/* Mostrar las imágenes */}
        {imageUrls.map((imageUrl, index) => (
          <div key={index} className="mt-3">
            <img
              src={imageUrl}
              alt={`Gráfica generada ${index + 1}`}
              className="max-w-full h-auto rounded-lg border border-gray-300 shadow-sm"
              style={{ maxHeight: '500px' }}
            />
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="whitespace-pre-wrap text-sm leading-relaxed">
      {message.content}
    </div>
  );
};

// Componente para botones desplegables
const DropdownButton = ({
  label,
  isActive,
  onClick,
  colorScheme
}: {
  label: string;
  isActive: boolean;
  onClick: () => void;
  colorScheme: string;
}) => (
  <button
    onClick={onClick}
    className={`inline-flex items-center gap-2 px-3 py-2 text-sm font-medium rounded-md transition-all duration-200 ${
      isActive
        ? `bg-${colorScheme}-50 text-${colorScheme}-700 border border-${colorScheme}-200`
        : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50 hover:text-gray-700'
    }`}
  >
    <span>{label}</span>
    {isActive ? <ChevronUpIcon className="w-4 h-4" /> : <ChevronDownIcon className="w-4 h-4" />}
  </button>
);

export default function ChatMessageWithDropdowns({ message }: ChatMessageWithDropdownsProps) {
  const [activeDropdown, setActiveDropdown] = useState<'reasoning' | 'code' | 'references' | null>(null);

  const metadata = message.metadata as any;
  const chatApiResponse = metadata?.chat_api_response || metadata;

  // 🔥 LOGS PARA DEBUGGING
  if (message.role === 'assistant') {
    console.log('\n💬 PROCESANDO MENSAJE EN COMPONENTE:');
    console.log('🆔 ID:', message.id);
    console.log('🗂️ METADATA KEYS:', Object.keys(metadata || {}));
    console.log('📊 Response Type:', metadata?.response_type);
    console.log('🔧 ChatApiResponse existe:', !!metadata?.chatApiResponse);

    // Buscar código en las ubicaciones correctas según la nueva estructura
    const codeGenerate = chatApiResponse?.generate_code;
    const codeGenerated = chatApiResponse?.generated_code;

    console.log('💻 Código en chatApiResponse.generate_code:', !!codeGenerate);
    console.log('💻 Código en chatApiResponse.generated_code:', !!codeGenerated);
    console.log('📚 Tiene citations?', !!chatApiResponse?.citations?.length);
    console.log('🧠 Tiene explicaciones?', !!(chatApiResponse?.ai_explanation || chatApiResponse?.pandasai_explanation));

    const foundCode = codeGenerate || codeGenerated;
    if (foundCode) {
      console.log('✅ CÓDIGO ENCONTRADO - Primeras 100 chars:', foundCode.substring(0, 100));
    } else {
      console.log('❌ NO SE ENCONTRÓ CÓDIGO en chatApiResponse');
      console.log('🔍 ChatApiResponse:', JSON.stringify(chatApiResponse, null, 2));
    }
  }

  // Verificaciones usando la estructura correcta de chatApiResponse
  const hasReasoning = !!(chatApiResponse?.ai_explanation || chatApiResponse?.pandasai_explanation || chatApiResponse?.process_explanation);
  const hasCode = !!(chatApiResponse?.generated_code);
  const hasReferences = !!(chatApiResponse?.citations?.length);

  // Obtener el código de la ubicación correcta
  const generatedCode = chatApiResponse?.generated_code;

  const toggleDropdown = (dropdown: 'reasoning' | 'code' | 'references') => {
    setActiveDropdown(activeDropdown === dropdown ? null : dropdown);
  };

  return (
    <div className="space-y-3">
      {/* Mensaje principal */}
      <div className="bg-gray-50 text-gray-900 border border-gray-200 px-4 py-3 rounded-2xl">
        <MessageContent message={message} metadata={metadata} chatApiResponse={chatApiResponse} />
      </div>

      {/* Botones desplegables */}
      {(hasReasoning || hasCode || hasReferences) && (
        <div className="flex gap-2 flex-wrap">
          {hasReasoning && (
            <DropdownButton
              label="Metodología"
              isActive={activeDropdown === 'reasoning'}
              onClick={() => toggleDropdown('reasoning')}
              colorScheme="blue"
            />
          )}
          {hasCode && (
            <DropdownButton
              label="Código"
              isActive={activeDropdown === 'code'}
              onClick={() => toggleDropdown('code')}
              colorScheme="green"
            />
          )}
          {hasReferences && (
            <DropdownButton
              label="Referencias"
              isActive={activeDropdown === 'references'}
              onClick={() => toggleDropdown('references')}
              colorScheme="orange"
            />
          )}
        </div>
      )}

      {/* Contenido de dropdowns */}
      {activeDropdown === 'reasoning' && hasReasoning && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 space-y-3">
          <h4 className="text-sm font-semibold text-blue-900">Metodología</h4>
          {chatApiResponse?.ai_explanation && (
            <div>
              <h5 className="text-xs font-semibold text-blue-800 mb-1">Explicación del análisis:</h5>
              <p className="text-sm text-blue-800 leading-relaxed">{chatApiResponse.ai_explanation}</p>
            </div>
          )}
          {chatApiResponse?.pandasai_explanation && (
            <div>
              <h5 className="text-xs font-semibold text-blue-800 mb-1">Proceso técnico:</h5>
              <p className="text-sm text-blue-800 leading-relaxed">{chatApiResponse.pandasai_explanation}</p>
            </div>
          )}
          {chatApiResponse?.process_explanation && (
            <div>
              <h5 className="text-xs font-semibold text-blue-800 mb-1">Explicación del proceso:</h5>
              <p className="text-sm text-blue-800 leading-relaxed">{chatApiResponse.process_explanation}</p>
            </div>
          )}
        </div>
      )}

      {activeDropdown === 'code' && hasCode && (
        <div className="bg-green-50 border border-green-200 rounded-lg p-4">
          <h4 className="text-sm font-semibold text-green-900 mb-2">Código generado</h4>
          <div className="rounded-md overflow-hidden border border-green-300">
            <SyntaxHighlighter
              language={chatApiResponse?.code_type || 'python'}
              style={tomorrow}
              customStyle={{
                margin: 0,
                fontSize: '13px',
                lineHeight: '1.4',
              }}
            >
              {generatedCode || 'No hay código disponible'}
            </SyntaxHighlighter>
          </div>
        </div>
      )}

      {activeDropdown === 'references' && hasReferences && (
        <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
          <h4 className="text-sm font-semibold text-orange-900 mb-3">Referencias de datos utilizados</h4>
          <div className="space-y-3">
            {chatApiResponse.citations.map((citation: any, index: number) => (
              <div key={index} className="bg-white border border-orange-200 rounded-md p-3">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-sm font-semibold text-orange-900">Fuente #{index + 1}</span>
                  <div className="text-xs text-orange-600 bg-orange-100 px-2 py-1 rounded">
                    {citation.source === 'Dataset' ? 'Dataset' : 'CSV'}
                  </div>
                </div>
                {citation.description && (
                  <div className="mb-3">
                    <span className="text-sm font-medium text-orange-800">Descripción:</span>
                    <p className="text-sm text-orange-700 mt-1">{citation.description}</p>
                  </div>
                )}
                {citation.columns_used && citation.columns_used.length > 0 && (
                  <div>
                    <span className="text-sm font-medium text-orange-800">Columnas utilizadas:</span>
                    <div className="flex flex-wrap gap-1 mt-1">
                      {citation.columns_used.map((column: string, colIndex: number) => (
                        <span
                          key={colIndex}
                          className="bg-orange-100 text-orange-700 px-2 py-1 rounded-sm text-xs font-medium"
                        >
                          {column}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}