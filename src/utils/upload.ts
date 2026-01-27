import { actions } from 'astro:actions';

export const uploadImage = async (file: File): Promise<string> => {
  const formData = new FormData();
  formData.append('image', file);
  const { data, error } = await actions.uploads.uploadImage(formData);

  if (error) {
    console.error('Upload failed:', error);
    throw new Error('Image upload failed');
  }

  return data.content;
};