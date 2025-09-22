'use client';

import { useState, useRef } from 'react';
import { useDocuments } from '@/hooks/useDocuments';
import Button from '@/components/ui/Button';
import Modal from '@/components/ui/Modal';
import Input from '@/components/ui/Input';

interface DocumentUploadProps {
  chatId: string;
}

export default function DocumentUpload({ chatId }: DocumentUploadProps) {
  const { addDocument, isAdding } = useDocuments(chatId);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [description, setDescription] = useState<string>('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const allowedTypes = [
    'text/csv',
    'application/vnd.ms-excel',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    '.csv',
    '.xls',
    '.xlsx'
  ];

  const openModal = () => {
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setUploadProgress(0);
    setDescription('');
    setSelectedFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) {
      setSelectedFile(null);
      return;
    }

    // Validar tipo de archivo
    const isValidType = allowedTypes.some(type =>
      file.type === type || file.name.toLowerCase().endsWith(type)
    );

    if (!isValidType) {
      alert('Solo se permiten archivos CSV y Excel (.csv, .xls, .xlsx)');
      event.target.value = '';
      setSelectedFile(null);
      return;
    }

    setSelectedFile(file);
  };

  const handleUpload = async () => {
    if (!selectedFile) return;

    console.log('🚀 DOCUMENTO: Iniciando proceso de carga de documento');
    console.log('📁 DOCUMENTO: Archivo seleccionado:', {
      fileName: selectedFile.name,
      fileSize: selectedFile.size,
      fileType: selectedFile.type,
      chatId: chatId,
      description: description
    });

    setIsUploading(true);
    setUploadProgress(0);

    try {
      // Verificar variables de entorno
      const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
      const uploadPreset = process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET;

      if (!cloudName || !uploadPreset) {
        throw new Error('Variables de entorno de Cloudinary no configuradas correctamente');
      }

      // Log de configuración
      console.log('☁️ CLOUDINARY: Configuración:', {
        cloudName,
        uploadPreset,
        fileName: selectedFile.name,
        fileSize: selectedFile.size,
        fileType: selectedFile.type
      });

      // Crear FormData para Cloudinary
      const formData = new FormData();
      formData.append('file', selectedFile);
      formData.append('upload_preset', uploadPreset);
      formData.append('resource_type', 'raw'); // Para archivos no de imagen

      const uploadUrl = `https://api.cloudinary.com/v1_1/${cloudName}/raw/upload`;
      console.log('🌐 CLOUDINARY: URL de subida:', uploadUrl);
      console.log('📦 CLOUDINARY: FormData preparado para envío');

      // Subir a Cloudinary
      console.log('⬆️ CLOUDINARY: Enviando archivo...');
      const response = await fetch(uploadUrl, {
        method: 'POST',
        body: formData,
      });

      console.log('📥 CLOUDINARY: Respuesta recibida:', {
        status: response.status,
        statusText: response.statusText,
        ok: response.ok,
        headers: Object.fromEntries(response.headers.entries())
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error('❌ CLOUDINARY: Error en respuesta:', {
          status: response.status,
          statusText: response.statusText,
          error: errorText
        });
        throw new Error(`Error al subir el archivo: ${response.status} - ${errorText}`);
      }

      const cloudinaryResult = await response.json();

      // Verificar que la respuesta de Cloudinary tenga los campos necesarios
      if (!cloudinaryResult.secure_url) {
        throw new Error('Respuesta inválida de Cloudinary: falta secure_url');
      }

      console.log('✅ CLOUDINARY: Archivo subido exitosamente:', {
        public_id: cloudinaryResult.public_id || 'unknown',
        secure_url: cloudinaryResult.secure_url,
        url: cloudinaryResult.url || 'unknown',
        format: cloudinaryResult.format || 'unknown',
        resource_type: cloudinaryResult.resource_type || 'unknown',
        bytes: cloudinaryResult.bytes || 0
      });

      // Preparar datos para el backend (solo los campos necesarios)
      const documentData = {
        conversation_id: chatId,  // Cambiado de chat_id a conversation_id
        url: cloudinaryResult.secure_url,
        description: description || `Archivo ${selectedFile.name}`,
      };

      console.log('📨 BACKEND: Enviando documento al backend:', documentData);

      // Agregar documento al chat
      addDocument(
        documentData,
        {
          onSuccess: (result) => {
            console.log('✅ BACKEND: Documento agregado exitosamente:', result);
            setIsUploading(false);
            closeModal();
            alert('Archivo subido exitosamente');
          },
          onError: (error) => {
            console.error('❌ BACKEND: Error al agregar documento:', error);

            const errorDetails = {
              message: error instanceof Error ? error.message : 'Error desconocido',
              stack: error instanceof Error ? error.stack : undefined,
              name: error instanceof Error ? error.name : 'UnknownError',
              type: typeof error
            };

            console.error('❌ BACKEND: Detalles del error:', errorDetails);
            alert('Error al agregar el documento al chat');
            setIsUploading(false);
          },
        }
      );

    } catch (error) {
      console.error('❌ DOCUMENTO: Error general en el proceso:', error);

      const errorDetails = {
        message: error instanceof Error ? error.message : 'Error desconocido',
        stack: error instanceof Error ? error.stack : undefined,
        name: error instanceof Error ? error.name : 'UnknownError',
        type: typeof error
      };

      console.error('❌ DOCUMENTO: Detalles del error:', errorDetails);
      alert('Error al subir el archivo');
      setIsUploading(false);
    }
  };

  return (
    <>
      <div className="p-4 border-t border-gray-200 bg-white">
        <button
          onClick={openModal}
          className="w-full flex items-center justify-center gap-2 px-4 py-3 text-sm font-medium text-gray-700 bg-gray-50 border border-gray-200 rounded-lg hover:bg-gray-100 hover:border-gray-300 transition-colors"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          Subir archivo
        </button>
      </div>

      <Modal
        isOpen={isModalOpen}
        onClose={closeModal}
        title="Subir Documento"
        size="md"
      >
        <div className="space-y-4">
          <div className="text-sm text-gray-600">
            Solo se permiten archivos CSV y Excel (.csv, .xls, .xlsx)
          </div>

          <Input
            label="Descripción del archivo"
            type="text"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Ej: Datos de ventas enero 2025"
            helperText="Breve descripción del contenido del archivo (opcional)"
          />

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Seleccionar archivo
            </label>
            <input
              ref={fileInputRef}
              type="file"
              onChange={handleFileSelect}
              accept=".csv,.xls,.xlsx,text/csv,application/vnd.ms-excel,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
              className="w-full p-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              disabled={isUploading || isAdding}
            />
            {selectedFile && (
              <div className="mt-2 text-sm text-gray-600">
                Archivo seleccionado: <span className="font-medium">{selectedFile.name}</span>
              </div>
            )}
          </div>

          {(isUploading || isAdding) && (
            <div className="space-y-2">
              <div className="text-sm text-gray-600">
                {isUploading ? 'Subiendo archivo...' : 'Procesando documento...'}
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                  style={{ width: isUploading ? '50%' : isAdding ? '100%' : `${uploadProgress}%` }}
                />
              </div>
            </div>
          )}

          <div className="flex gap-2 justify-end">
            <Button
              type="button"
              variant="secondary"
              onClick={closeModal}
              disabled={isUploading || isAdding}
            >
              Cancelar
            </Button>
            <Button
              type="button"
              onClick={handleUpload}
              disabled={!selectedFile || isUploading || isAdding}
              isLoading={isUploading || isAdding}
            >
              Subir Archivo
            </Button>
          </div>
        </div>
      </Modal>
    </>
  );
}