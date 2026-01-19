import { actions } from 'astro:actions';
import { withState } from '@astrojs/react/actions';
import { useActionState, useState, useEffect } from "react";
import { TextInput } from './TextInput';
import Select from './Select';
import {MilkdownEditor} from './MilkdownCrepeEditor';
import FileUpload from './FileUpload';

export function CampaignForm({ initialData }) {
    const [systems, setSystems] = useState([]);
    useEffect(() => {
        async function fetchSystems() {
            const { data, error } = await actions.systems.getAllSystems();
            
            if (!error && data) {

                const formattedSystems = data.map(system => ({
                    value: system.id,
                    label: system.name
                }));
                setSystems(formattedSystems);
            }
        }
        fetchSystems();
    }, []);

    const [state, action, isPending] = useActionState(
        withState(actions.saveCampaign),
        {data: null, error: undefined}
    )

    const handleSubmit = (formData) => {
        console.log("Form fields:", Array.from(formData.keys()));
        // log key and value
        for (let [key, value] of formData.entries()) {
            console.log(`${key}:`, value);
        }
        //action(formData);
    }
    

    return (
        <form action={handleSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-8 p-6">
            {initialData?.id && <input type="hidden" name="id" value={initialData.id} />}
            <div className="flex justify-end lg:col-span-3">
                <button
                    type="submit"
                    className={`btn btn-primary ${isPending ? 'btn-disabled' : ''}`}
                    disabled={isPending}
                >
                    {isPending ? 'Saving...' : 'Save Campaign'}
                </button>
                {initialData?.id && (
                    <button 
                        className={`btn btn-primary ${isPending ? 'btn-disabled' : ''}`}
                        >Publish
                    </button>
                )}
            </div>
            <div className="lg:col-span-2 flex flex-col gap-6">
                <div className="card bg-base-100 shadow-xl p-6">
                    <h2 className="card-title mb-4">Content</h2>
                    <div className="tabs tabs-lift">
                        <input type="radio" name="public_private_content" className="tab" aria-label="Public" defaultChecked />
                        <div className="tab-content bg-base-100 border-base-300 p-6">
                            <fieldset className="fieldset">
                                <legend className="fieldset-legend">Public Content</legend>
                                <MilkdownEditor
                                    name='content'
                                    defaultValue={initialData?.content || ''}
                                />
                            </fieldset>
                        </div>
                        <input type="radio" name="public_private_content" className="tab" aria-label="Private" />
                        <div className="tab-content bg-base-100 border-base-300 p-6">
                            <fieldset className="fieldset">
                                <legend className="fieldset-legend">Private Content</legend>
                                <MilkdownEditor
                                    name='hiddenContent'
                                    defaultValue={initialData?.hiddenContent || ''}
                                />
                            </fieldset>
                        </div>
                    </div>
                </div>
            </div>
            <div className="card bg-base-100 shadow-xl p-6">
                <h2 className="card-title mb-4">Details</h2>
                <TextInput
                    id="title"
                    name="title"
                    label="Campaign Title"
                    value={initialData?.title || ''}
                    error={state.error?.fieldErrors?.title}
                    placeholder="Enter campaign title"
                    maxLength={100}
                    required
                />
                <TextInput
                    id="subtitle"
                    name="subtitle"
                    label="Campaign Subtitle"
                    value={initialData?.subtitle || ''}
                    error={state.error?.fieldErrors?.subtitle}
                    placeholder="Enter campaign subtitle"
                    maxLength={100}
                    required
                />
                <Select
                    id="systemId"
                    name="systemId"
                    label="System Name"
                    placeholder="Select system"
                    defaultValue={initialData?.systemId || null}
                    error={state.error?.fieldErrors?.systemId}
                    options={systems}
                />
                <h2 className="card-title mt-4 mb-4">Media</h2>
                <FileUpload 
                    imageName="coverImage"
                    imageAltName="coverImageAlt"
                    setFocalPoint={true}
                    focalXName="coverImageFocalX"
                    focalYName="coverImageFocalY"
                    artistNameName="artistName"
                    artistURLName="artistURL"
                />
            </div>
        </form>
    );
}