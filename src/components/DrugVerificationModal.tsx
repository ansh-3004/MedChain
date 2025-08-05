import React, { useState, useRef } from 'react';
import { X, Upload, CheckCircle, XCircle, Pill, Calendar, FileText } from 'lucide-react';
import { supabaseDataManager } from '../services/SupabaseDataManager';
import { Medicine } from '../types';
import { readQRFromFile } from '../utils/qrReader';

interface DrugVerificationModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const DrugVerificationModal: React.FC<DrugVerificationModalProps> = ({ isOpen, onClose }) => {
  const [qrData, setQrData] = useState('');
  const [verificationResult, setVerificationResult] = useState<{
    isValid: boolean;
    medicine?: Medicine;
    error?: string;
  } | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setIsLoading(true);
      setUploadError('');
      
      try {
        const qrCodeData = await readQRFromFile(file);
        setQrData(qrCodeData);
        handleVerification(qrCodeData);
      } catch (error) {
        setUploadError('Failed to read QR code from image. Please try another image.');
        console.error('QR reading error:', error);
      } finally {
        setIsLoading(false);
      }
    }
  };

  const handleVerification = (data?: string) => {
    const dataToVerify = data || qrData;
    if (!dataToVerify.trim()) return;
    
    setIsLoading(true);
    setTimeout(() => {
      supabaseDataManager.verifyDrugByQR(dataToVerify).then(result => {
        setVerificationResult(result);
        setIsLoading(false);
      }).catch(error => {
        setVerificationResult({ isValid: false, error: 'Verification failed' });
        setIsLoading(false);
      });
    }, 1000);
  };

  const handleClose = () => {
    setQrData('');
    setVerificationResult(null);
    setIsLoading(false);
    setUploadError('');
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div className="flex items-center">
            <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-xl flex items-center justify-center mr-3">
              <Pill className="w-5 h-5 text-white" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-gray-900">Verify Drug</h2>
              <p className="text-sm text-gray-600">Check if your medicine is legitimate</p>
            </div>
          </div>
          <button
            onClick={handleClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Upload Section */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-3">
              Upload QR Code Image
            </label>
            <div
              onClick={() => fileInputRef.current?.click()}
              className="border-2 border-dashed border-gray-300 rounded-xl p-6 text-center hover:border-blue-400 hover:bg-blue-50 transition-all cursor-pointer"
            >
              <Upload className="w-8 h-8 text-gray-400 mx-auto mb-2" />
              <p className="text-sm text-gray-600">Click to upload QR code image</p>
              <p className="text-xs text-gray-500 mt-1">Supports JPG, PNG formats</p>
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileUpload}
              className="hidden"
            />
            {uploadError && (
              <p className="text-red-600 text-sm mt-2">{uploadError}</p>
            )}
          </div>

          {/* Manual Input */}
          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-gray-300" />
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-2 bg-white text-gray-500">Or enter manually</span>
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              QR Code Data
            </label>
            <input
              type="text"
              value={qrData}
              onChange={(e) => setQrData(e.target.value)}
              placeholder="Enter QR code data (e.g., MED-BATCH123-ORG001)"
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
            />
          </div>

          {/* Verify Button */}
          <button
            onClick={() => handleVerification()}
            disabled={!qrData.trim() || isLoading}
            className="w-full bg-gradient-to-r from-blue-500 to-cyan-500 text-white py-3 px-6 rounded-lg hover:from-blue-600 hover:to-cyan-600 transition-all duration-200 font-semibold shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
          >
            {isLoading ? (
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
            ) : (
              <CheckCircle className="w-5 h-5 mr-2" />
            )}
            {isLoading ? 'Verifying...' : 'Verify Drug'}
          </button>

          {/* Results */}
          {verificationResult && (
            <div className={`rounded-xl p-4 border-l-4 ${
              verificationResult.isValid 
                ? 'bg-green-50 border-green-400' 
                : 'bg-red-50 border-red-400'
            }`}>
              <div className="flex items-start">
                {verificationResult.isValid ? (
                  <CheckCircle className="w-6 h-6 text-green-500 mr-3 mt-0.5" />
                ) : (
                  <XCircle className="w-6 h-6 text-red-500 mr-3 mt-0.5" />
                )}
                <div className="flex-1">
                  <h3 className={`font-semibold ${
                    verificationResult.isValid ? 'text-green-800' : 'text-red-800'
                  }`}>
                    {verificationResult.isValid ? 'Legitimate Drug ✓' : 'Verification Failed ✗'}
                  </h3>
                  
                  {verificationResult.isValid && verificationResult.medicine ? (
                    <div className="mt-3 space-y-2 text-sm">
                      <div className="flex items-center">
                        <Pill className="w-4 h-4 text-green-600 mr-2" />
                        <span className="font-medium">Medicine:</span>
                        <span className="ml-2">{verificationResult.medicine.medicineName}</span>
                      </div>
                      <div className="flex items-center">
                        <FileText className="w-4 h-4 text-green-600 mr-2" />
                        <span className="font-medium">Composition:</span>
                        <span className="ml-2">{verificationResult.medicine.composition}</span>
                      </div>
                      <div className="flex items-center">
                        <Calendar className="w-4 h-4 text-green-600 mr-2" />
                        <span className="font-medium">Expiry Date:</span>
                        <span className="ml-2">{new Date(verificationResult.medicine.expiryDate).toLocaleDateString()}</span>
                      </div>
                      <div className="flex items-center">
                        <span className="font-medium">Batch ID:</span>
                        <span className="ml-2 font-mono text-blue-600">{verificationResult.medicine.batchId}</span>
                      </div>
                      <div className="flex items-center">
                        <span className="font-medium">Manufacturer:</span>
                        <span className="ml-2">{verificationResult.medicine.organizationName}</span>
                      </div>
                    </div>
                  ) : (
                    <p className="text-red-700 text-sm mt-1">
                      {verificationResult.error || 'This drug could not be verified. It may be counterfeit.'}
                    </p>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default DrugVerificationModal;