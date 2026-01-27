import { actions } from 'astro:actions';
import { useState, useEffect } from 'react';

interface Campaign {
    id: number;
    slug: string;
    title: string;
    subtitle: string | null;
    systemId: number;
    systemName: string | null;
    coverImage: string | null;
    status: string;
    createdAt: string;
    updatedAt: string | null;
    published: boolean;
}

export function CampaignsList() {
    const [campaigns, setCampaigns] = useState<Campaign[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        async function fetchCampaigns() {
            const { data, error } = await actions.campaigns.getCampaignsWithSystem();

            if (error) {
                setError('Failed to load campaigns');
                setLoading(false);
                return;
            }

            if (data) {
                setCampaigns(data as Campaign[]);
            }
            setLoading(false);
        }
        fetchCampaigns();
    }, []);

    if (loading) {
        return (
            <div className="flex justify-center items-center p-8">
                <span className="loading loading-spinner loading-lg"></span>
            </div>
        );
    }

    if (error) {
        return (
            <div className="alert alert-error">
                <span>{error}</span>
            </div>
        );
    }

    if (campaigns.length === 0) {
        return (
            <div className="alert alert-info">
                <span>No campaigns found. <a href="/campaigns/new" className="link">Create your first campaign</a></span>
            </div>
        );
    }

    return (
        <div className="overflow-x-auto">
            <table className="table table-zebra">
                <thead>
                    <tr>
                        <th>Campaign</th>
                        <th>System</th>
                        <th>Status</th>
                        <th>Created</th>
                    </tr>
                </thead>
                <tbody>
                    {campaigns.map((campaign) => (
                        <tr key={campaign.id}>
                            <td>
                                <a
                                    href={`/campaigns/${campaign.id}`}
                                    className="link link-primary font-medium"
                                >
                                    {campaign.title}
                                </a>
                                {campaign.subtitle && (
                                    <div className="text-sm text-base-content/70">{campaign.subtitle}</div>
                                )}
                            </td>
                            <td>
                                {campaign.systemId && campaign.systemName ? (
                                    <a
                                        href={`/systems/${campaign.systemId}`}
                                        className="link link-secondary"
                                    >
                                        {campaign.systemName}
                                    </a>
                                ) : (
                                    <span className="text-base-content/50">-</span>
                                )}
                            </td>
                            <td>
                                <span className={`badge ${getStatusBadgeClass(campaign.status)}`}>
                                    {campaign.status}
                                </span>
                            </td>
                            <td className="text-sm">
                                {new Date(campaign.createdAt).toLocaleDateString()}
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}

function getStatusBadgeClass(status: string): string {
    switch (status.toLowerCase()) {
        case 'active':
            return 'badge-success';
        case 'planning':
            return 'badge-info';
        case 'on hold':
            return 'badge-warning';
        case 'completed':
            return 'badge-neutral';
        case 'cancelled':
            return 'badge-error';
        default:
            return 'badge-ghost';
    }
}

export default CampaignsList;
