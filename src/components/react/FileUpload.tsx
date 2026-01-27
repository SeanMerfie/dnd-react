import { useState, useEffect, useRef, type ChangeEvent } from 'react';
import { TextInput } from './TextInput';

interface FileUploadProps {
    imageName: string;
    imageAltName: string;
    setFocalPoint?: boolean;
    focalXName?: string;
    focalYName?: string;
    artistNameName?: string;
    artistURLName?: string;
    initialImage?: string | null;
    initialAlt?: string | null;
    initialFocalX?: number | null;
    initialFocalY?: number | null;
    initialArtistName?: string | null;
    initialArtistURL?: string | null;
}

const FileUpload = ({
    imageName,
    imageAltName,
    setFocalPoint = false,
    focalXName,
    focalYName,
    artistNameName,
    artistURLName,
    initialImage,
    initialAlt,
    initialFocalX,
    initialFocalY,
    initialArtistName,
    initialArtistURL
}: FileUploadProps) => {
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [preview, setPreview] = useState<string | null>(initialImage || null);

    const [focalPoint, setFocalPointCoords] = useState<{ x: number; y: number }>({
        x: initialFocalX ?? 50,
        y: initialFocalY ?? 50
    });
    const imgRef = useRef<HTMLImageElement>(null);
    const isFocalPointEnabled = setFocalPoint && focalXName && focalYName;

    useEffect(() => {
        return () => {
        if (preview) URL.revokeObjectURL(preview);
        };
    }, [preview]);

    const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            setSelectedFile(file);
            setPreview(URL.createObjectURL(file));
        }
    };

    const handleImageClick = (e: React.MouseEvent<HTMLImageElement>) => {
        if (!isFocalPointEnabled || !imgRef.current) return;

        const rect = imgRef.current.getBoundingClientRect();
        
        // Calculate position relative to the image as a percentage
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        console.log(`Focal Point set to: x=${x}%, y=${y}%`);
        setFocalPointCoords({ 
            x: Math.round(Math.max(0, Math.min(100, (x / rect.width) * 100))), 
            y: Math.round(Math.max(0, Math.min(100, (y / rect.height) * 100)))
        });
    };

    return <div>
        <input name={imageName} type="file" className="file-input w-full" onChange={handleFileChange} accept="image/*"/>
        {preview && (
            <div className='relative inline-block' style={{ marginTop: '15px' }}>
                <img 
                    ref={imgRef}
                    src={preview} 
                    alt="Upload preview" 
                    style={{ 
                        width: '100%',
                        maxHeight: '400px',
                        objectFit: 'contain', 
                        display: 'block'
                    }} 
                    onClick={handleImageClick}
                />
                {isFocalPointEnabled && focalPoint && (
                    <div 
                        className="absolute w-6 h-6 rounded-full border-2 border-white bg-black/30 shadow-sm pointer-events-none transform -translate-x-1/2 -translate-y-1/2 transition-all duration-75 ease-out"
                        style={{left: `${focalPoint.x}%`, top: `${focalPoint.y}%`}}
                    >
                        <div className="absolute top-1/2 left-1/2 w-1.5 h-1.5 bg-white rounded-full transform -translate-x-1/2 -translate-y-1/2"></div>
                    </div>
                )}
                {isFocalPointEnabled &&
                    <input type="hidden" name={focalXName} value={focalPoint ? focalPoint.x : ''} />
                }
                {isFocalPointEnabled &&
                    <input type="hidden" name={focalYName} value={focalPoint ? focalPoint.y : ''} />
                }
            </div>
        )}
        <TextInput label='Image Alt' name={imageAltName} placeholder='A descriptive alt text for the image' error='' maxLength={150} value={initialAlt || ''}/>
        {artistNameName && (
            <TextInput
                label="Artist Name"
                name={artistNameName}
                placeholder="e.g. Jane Doe"
                error=''
                value={initialArtistName || ''}
            />
        )}
        {artistURLName && (
            <TextInput
                label="Artist URL"
                name={artistURLName}
                placeholder="https://..."
                error=''
                value={initialArtistURL || ''}
            />
        )}
    </div>;
}

export default FileUpload;