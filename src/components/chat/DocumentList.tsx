'use client';

import { useDocuments } from '@/hooks/useDocuments';
import { Document } from '@/lib/types';

interface DocumentListProps {
  chatId: string;
}

export default function DocumentList({ chatId }: DocumentListProps) {
  const { documents, isLoading, error, deleteDocument } = useDocuments(chatId);

  const getFileName = (url: string) => {
    try {
      const urlParts = url.split('/');
      const fileName = urlParts[urlParts.length - 1];
      return decodeURIComponent(fileName.split('.')[0]);
    } catch {
      return 'Archivo';
    }
  };

  const getFileExtension = (url: string) => {
    try {
      const fileName = url.split('/').pop() || '';
      const extension = fileName.split('.').pop();
      return extension?.toLowerCase() || '';
    } catch {
      return '';
    }
  };

  const handleDelete = (documentId: string) => {
    if (confirm('¿Estás seguro de que quieres eliminar este documento?')) {
      deleteDocument(documentId);
    }
  };

  if (isLoading) {
    return (
      <div className="p-4 border-t border-gray-200">
        <div className="text-sm text-gray-500">Cargando documentos...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-4 border-t border-gray-200">
        <div className="text-sm text-red-500">Error al cargar documentos</div>
      </div>
    );
  }

  if (documents.length === 0) {
    return (
      <div className="p-4 border-t border-gray-200">
        <div className="text-sm text-gray-500">No hay documentos</div>
      </div>
    );
  }

  return (
    <div className="border-t border-gray-200 bg-white">
      <div className="p-4">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-medium text-gray-900">
            Archivos {documents.length > 0 && `(${documents.length})`}
          </h3>
        </div>

        <div className="space-y-2 max-h-32 overflow-y-auto">
          {documents.map((document: Document) => {
            const fileName = getFileName(document.url);
            const extension = getFileExtension(document.url);

            return (
              <div
                key={document.id}
                className="flex items-center justify-between p-3 bg-gray-50 hover:bg-gray-100 rounded-lg transition-colors group"
              >
                <div className="flex items-center min-w-0 flex-1">
                  <div className="mr-3 flex-shrink-0">
                    <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                      {extension === 'csv' && (
                        <svg className="w-4 h-4 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                        </svg>
                      )}
                      {(extension === 'xlsx' || extension === 'xls') && (
                        <svg className="w-4 h-4 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                        </svg>
                      )}
                      {!['csv', 'xlsx', 'xls'].includes(extension) && (
                        <svg className="w-4 h-4 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                        </svg>
                      )}
                    </div>
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="text-sm font-medium text-gray-900 truncate">
                      {document.context && document.context !== fileName ? document.context : fileName}
                    </div>
                    <div className="text-xs text-gray-500 mt-0.5">
                      {extension.toUpperCase()} • {new Date(document.created_at).toLocaleDateString('es-ES', {
                        day: 'numeric',
                        month: 'short'
                      })}
                    </div>
                  </div>
                </div>

                <div className="flex items-center space-x-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <a
                    href={document.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-1 text-gray-400 hover:text-blue-600 transition-colors"
                    title="Ver archivo"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                    </svg>
                  </a>
                  <button
                    onClick={() => handleDelete(document.id)}
                    className="p-1 text-gray-400 hover:text-red-600 transition-colors"
                    title="Eliminar archivo"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}