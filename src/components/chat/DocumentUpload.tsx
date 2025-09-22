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
  const [, setUploadProgress] = useState(0);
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

    setIsUploading(true);
    setUploadProgress(0);

    try {
      // Log de configuración
      console.log('Cloudinary Config:', {
        cloudName: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
        uploadPreset: process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET,
        fileName: selectedFile.name,
        fileSize: selectedFile.size,
        fileType: selectedFile.type
      });

      // Crear FormData para Cloudinary
      const formData = new FormData();
      formData.append('file', selectedFile);
      formData.append('upload_preset', process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET!);
      formData.append('resource_type', 'raw'); // Para archivos no de imagen

      const uploadUrl = `https://api.cloudinary.com/v1_1/${process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME}/raw/upload`;
      console.log('Upload URL:', uploadUrl);

      // Subir a Cloudinary
      const response = await fetch(uploadUrl, {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error('Cloudinary Error Response:', {
          status: response.status,
          statusText: response.statusText,
          error: errorText
        });
        throw new Error(`Error al subir el archivo: ${response.status} - ${errorText}`);
      }

      const cloudinaryResult = await response.json();

      // Agregar documento al chat
      addDocument(
        {
          chat_id: chatId,
          url: cloudinaryResult.secure_url,
          row_titles: 1,
          columns_explication: {},
          context: description || `Archivo ${selectedFile.name}`,
        },
        {
          onSuccess: () => {
            closeModal();
            alert('Archivo subido exitosamente');
          },
          onError: (error) => {
            console.error('Error al agregar documento:', error);
            alert('Error al agregar el documento al chat');
          },
        }
      );

    } catch (error) {
      console.error('Error uploading file:', error);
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
                  style={{ width: isUploading ? '50%' : '100%' }}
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