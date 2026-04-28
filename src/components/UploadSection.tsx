import React, { useRef, useState } from "react";
import { Upload, Camera, Trash2, Zap, Image as ImageIcon } from "lucide-react";
import { cn } from "../lib/utils";

interface UploadSectionProps {
  onScan: (image: string) => void;
  isLoading: boolean;
}

export const UploadSection: React.FC<UploadSectionProps> = ({ onScan, isLoading }) => {
  const [preview, setPreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleClear = () => {
    setPreview(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleScan = () => {
    if (preview) {
      onScan(preview);
    }
  };

  return (
    <div className="w-full max-w-2xl mx-auto space-y-6">
      <div 
        className={cn(
          "relative group border-2 border-dashed transition-all duration-300 p-8 flex flex-col items-center justify-center min-h-[350px] rounded-2xl",
          preview ? "border-eco-green bg-eco-light/50" : "border-slate-200 hover:border-eco-green hover:bg-eco-light/30 cursor-pointer"
        )}
        onClick={() => !preview && fileInputRef.current?.click()}
      >
        {preview ? (
          <div className="relative w-full aspect-video overflow-hidden rounded-xl border border-slate-200 shadow-lg">
            <img 
              src={preview} 
              alt="Waste Preview" 
              className="w-full h-full object-cover"
            />
            <div className="absolute top-2 right-2 flex gap-2">
              <button 
                onClick={(e) => { e.stopPropagation(); handleClear(); }}
                className="p-2 bg-white/90 text-red-500 hover:bg-red-50 rounded-full shadow-sm transition-colors"
                title="Discard Image"
              >
                <Trash2 size={20} />
              </button>
            </div>
          </div>
        ) : (
          <div className="text-center space-y-4">
            <div className="w-20 h-20 mx-auto flex items-center justify-center bg-eco-light text-eco-green rounded-full shadow-sm">
              <ImageIcon size={32} />
            </div>
            <div>
              <p className="text-xl font-semibold text-slate-800">Upload item for analysis</p>
              <p className="text-sm text-slate-500">Supported formats: JPG, PNG, WEBP</p>
            </div>
            <button className="px-6 py-2 text-eco-green font-medium border border-eco-green rounded-full hover:bg-eco-green hover:text-white transition-all">
              Choose from Device
            </button>
          </div>
        )}
        <input 
          type="file" 
          ref={fileInputRef}
          className="hidden" 
          accept="image/*" 
          onChange={handleFileChange}
        />
      </div>

      <div className="flex gap-4">
        <button 
          onClick={handleScan}
          disabled={!preview || isLoading}
          className={cn(
            "flex-1 h-16 flex items-center justify-center gap-3 font-bold text-xl rounded-xl transition-all",
            !preview || isLoading 
              ? "bg-slate-100 text-slate-400 cursor-not-allowed border border-slate-200" 
              : "bg-eco-green text-white hover:bg-eco-dark shadow-md active:scale-[0.99]"
          )}
        >
          {isLoading ? (
            <div className="flex items-center gap-3">
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
              <span>Analyzing Molecular Structure...</span>
            </div>
          ) : (
            <>
              <Zap size={24} />
              <span>Scan for Waste Protocol</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
};
