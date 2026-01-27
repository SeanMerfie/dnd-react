import { actions } from 'astro:actions';
import { withState } from '@astrojs/react/actions';
import { useActionState, useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { navigate } from 'astro:transitions/client';
import { TextInput } from './TextInput';
import Select from './Select';
import {MilkdownEditor} from './MilkdownCrepeEditor';
import FileUpload from './FileUpload';
import Button from './Button';
import { Modal } from './Modal';
import { SystemForm } from './SystemForm';
import MultiSelector from './MultiSelector';

interface ImageData {
    id: number;
    groupId: string;
    contentId: number;
    contentType: string;
    imageSize: string;
    imagePath: string;
    imageAlt?: string | null;
    imageFocalX?: number | null;
    imageFocalY?: number | null;
    imageArtist?: string | null;
    imageArtistUrl?: string | null;
}

interface ImageGroup {
    full?: ImageData;
    content?: ImageData;
    thumbnail?: ImageData;
}

interface CampaignData {
    id?: number | null;
    title?: string | null;
    subtitle?: string | null;
    systemId?: number | null;
    content?: string | null;
    hiddenContent?: string | null;
    images?: ImageGroup[];
    tags?: string[];
    status?: string | null;
}

interface SystemsSelect {
    value: string;
    label: string;
}

const CampaignForm = ({ initialData }: { initialData?: CampaignData }) => {
    const [systems, setSystems] = useState<SystemsSelect[]>([]);
    const [tags, setTags] = useState<string[]>([]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [headerPortal, setHeaderPortal] = useState<HTMLElement | null>(null);

    useEffect(() => {
        setHeaderPortal(document.getElementById('header-actions-portal'));
    }, []);

    useEffect(() => {
        async function fetchSystems() {
            const { data, error } = await actions.systems.getAllSystems();

            if (!error && data) {

                const formattedSystems = data.map(system => ({
                    value: system.id.toString(),
                    label: system.name
                }));
                setSystems(formattedSystems);
            }
        }
        fetchSystems();
    }, []);

    useEffect(() => {
        async function fetchTags() {
            const { data, error } = await actions.tags.getAllTags();
            if (!error && data) {
                setTags(data.map(t => t.tag));
            }
        }
        fetchTags();
    }, []);

    const handleSystemCreated = ({id, name}: {id: string; name: string}) => {

        const formattedSystem = {
            value: id,
            label: name
        };
        setSystems([...systems, formattedSystem]);
        setIsModalOpen(false);
    };

    const [state, action, isPending] = useActionState(
        withState(actions.campaigns.upsertCampaign),
        { data: null, error: undefined } as any,
    );

    useEffect(() => {
        if (state?.data) {
            const campaignId = state.data.id;
            if (campaignId) {
                navigate(`/campaigns/${campaignId}`);
            }
        }
    }, [state]);

    const handleSubmit = (formData: FormData) => {
        action(formData);
    }
    

    return (
        <>
        <form id="campaign-form" action={handleSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {initialData?.id && <input type="hidden" name="id" value={initialData.id} />}
            {state?.error && (
                <div className="lg:col-span-3 alert alert-error">
                    <svg xmlns="http://www.w3.org/2000/svg" className="stroke-current shrink-0 h-6 w-6" fill="none" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <span>{state.error || 'An error occurred while saving the campaign'}</span>
                </div>
            )}
            <div className="lg:col-span-2 lg:max-h-[calc(100vh-12rem)] lg:overflow-y-auto flex flex-col gap-6">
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
            <div className="lg:sticky lg:top-6 lg:max-h-[calc(100vh-12rem)] lg:overflow-y-auto card bg-base-100 shadow-xl p-6">
                <h2 className="card-title mb-4">Details</h2>
                <TextInput
                    id="title"
                    name="title"
                    label="Campaign Title"
                    value={initialData?.title || ''}
                    placeholder="Enter campaign title"
                    maxLength={100}
                    required
                />
                <TextInput
                    id="subtitle"
                    name="subtitle"
                    label="Campaign Subtitle"
                    value={initialData?.subtitle || ''}
                    placeholder="Enter campaign subtitle"
                    maxLength={100}
                    required
                />
                <div className="flex gap-2 items-end">
                    <div className="flex-1 w-[80%]">
                        <Select
                            id="systemId"
                            name="systemId"
                            label="System Name"
                            placeholder="Select system"
                            defaultValue={initialData?.systemId?.toString() || "none"}
                            options={systems}
                        />
                    </div>
                    <div className="w-[20%] py-1">
                        <Button
                            type="button"
                            label="Add"
                            onClick={() => setIsModalOpen(true)}
                            additionalClasses="btn-primary w-full"
                        />
                    </div>
                </div>
                <h2 className="card-title mt-4 mb-4">Media</h2>
                <FileUpload
                    imageName="coverImage"
                    imageAltName="coverImageAlt"
                    setFocalPoint={true}
                    focalXName="coverImageFocalX"
                    focalYName="coverImageFocalY"
                    artistNameName="artistName"
                    artistURLName="artistURL"
                    initialImage={initialData?.images?.[0]?.content?.imagePath}
                    initialAlt={initialData?.images?.[0]?.content?.imageAlt}
                    initialFocalX={initialData?.images?.[0]?.content?.imageFocalX}
                    initialFocalY={initialData?.images?.[0]?.content?.imageFocalY}
                    initialArtistName={initialData?.images?.[0]?.content?.imageArtist}
                    initialArtistURL={initialData?.images?.[0]?.content?.imageArtistUrl}
                />
                <Select
                    id="status"
                    name="status"
                    label="Status"
                    placeholder='Select Status'
                    defaultValue={initialData?.status || 'active'}
                    options={[
                        { value: 'Planning', label: 'Planning' },
                        { value: 'Active', label: 'Active' },
                        { value: 'On Hold', label: 'On Hold' },
                        { value: 'Completed', label: 'Completed' },
                        { value: 'Cancelled', label: 'Cancelled' },
                    ]}
                />
                <MultiSelector
                    name="tags"
                    label="Tags"
                    placeholder="Add tags..."
                    options={tags}
                    defaultValue={initialData?.tags}
                />
            </div>
        </form>
            <Modal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                title="Create New System"
            >
                <SystemForm onSuccess={handleSystemCreated} />
            </Modal>
            {headerPortal && createPortal(
                <div className="flex gap-2">
                    <button
                        type="submit"
                        form="campaign-form"
                        className={`btn btn-primary btn-sm ${isPending ? 'btn-disabled' : ''}`}
                        disabled={isPending}
                    >
                        {isPending ? 'Saving...' : 'Save Campaign'}
                    </button>
                    {initialData?.id && (
                        <button
                            type="button"
                            className={`btn btn-primary btn-sm ${isPending ? 'btn-disabled' : ''}`}
                        >
                            Publish
                        </button>
                    )}
                </div>,
                headerPortal
            )}
        </>
    );
}

export default CampaignForm;