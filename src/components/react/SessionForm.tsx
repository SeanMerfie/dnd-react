import { actions } from 'astro:actions';
import { withState } from '@astrojs/react/actions';
import { useActionState, useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { navigate } from 'astro:transitions/client';
import { TextInput } from './TextInput';
import { DateInput } from './DateInput';
import Select from './Select';
import { MilkdownEditor } from './MilkdownCrepeEditor';
import FileUpload from './FileUpload';

interface CampaignSelect {
    value: string;
    label: string;
}

interface SessionData {
    id?: number;
    campaignId?: number;
    title?: string;
    subtitle?: string;
    sessionDate?: string;
    content?: string;
    hiddenContent?: string;
    coverImage?: string;
    imageAlt?: string;
    imageFocalX?: number;
    imageFocalY?: number;
    imageArtist?: string;
    imageArtistUrl?: string;
}

interface SessionFormProps {
    initialData?: SessionData;
    campaignId?: number;
}

export function SessionForm({ initialData, campaignId }: SessionFormProps) {
    const [campaigns, setCampaigns] = useState<CampaignSelect[]>([]);
    const [headerPortal, setHeaderPortal] = useState<HTMLElement | null>(null);

    useEffect(() => {
        setHeaderPortal(document.getElementById('header-actions-portal'));
    }, []);

    useEffect(() => {
        async function fetchCampaigns() {
            const { data, error } = await actions.campaigns.getActiveCampaignsSelect();

            if (!error && data) {
                 const formattedCampaigns = data.map(campaign => ({
                    value: campaign.id.toString(),
                    label: campaign.name
                }));
                setCampaigns(formattedCampaigns);
            }
        }
        fetchCampaigns();
    }, []);

    const [state, action, isPending] = useActionState(
        withState(actions.sessions.upsertSession),
        { data: null, error: undefined } as any
    );

    useEffect(() => {
        if (state?.data) {
            const sessionId = state.data[0]?.id;
            if (sessionId) {
                navigate(`/sessions/${sessionId}`);
            }
        }
    }, [state]);

    const handleSubmit = (formData: FormData) => {
        action(formData);
    };

    const defaultCampaignId = initialData?.campaignId || campaignId || null;

    return (
        <form action={handleSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-8 p-6">
            {initialData?.id && <input type="hidden" name="id" value={initialData.id} />}
            {state?.error && (
                <div className="lg:col-span-3 alert alert-error">
                    <svg xmlns="http://www.w3.org/2000/svg" className="stroke-current shrink-0 h-6 w-6" fill="none" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <span>{state.error.message || 'An error occurred while saving the session'}</span>
                </div>
            )}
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
                    label="Session Title"
                    value={initialData?.title || ''}
                    error={state.error?.fieldErrors?.title}
                    placeholder="Enter session title"
                    maxLength={100}
                    required
                />
                <TextInput
                    id="subtitle"
                    name="subtitle"
                    label="Session Subtitle"
                    value={initialData?.subtitle || ''}
                    error={state.error?.fieldErrors?.subtitle}
                    placeholder="Enter session subtitle"
                    maxLength={100}
                />
                <Select
                    id="campaignId"
                    name="campaignId"
                    label="Campaign"
                    placeholder="Select campaign"
                    defaultValue={initialData?.campaignId?.toString() || "none"}
                    error={state.error?.fieldErrors?.campaignId}
                    options={campaigns}
                />
                <DateInput
                    id="sessionDate"
                    name="sessionDate"
                    label="Session Date"
                    value={initialData?.sessionDate || ''}
                    error={state.error?.fieldErrors?.sessionDate}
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
                    initialImage={initialData?.coverImage}
                    initialAlt={initialData?.imageAlt}
                    initialFocalX={initialData?.imageFocalX}
                    initialFocalY={initialData?.imageFocalY}
                    initialArtistName={initialData?.imageArtist}
                    initialArtistURL={initialData?.imageArtistUrl}
                />
            </div>
        </form>
    );
}
