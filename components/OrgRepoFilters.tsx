'use client'

import { useState, useEffect } from 'react'

interface OrgRepoFiltersProps {
    activities: Array<{ repoName: string }>
    onOrgChange: (org: string) => void
    onRepoChange: (repo: string) => void
}

export default function OrgRepoFilters({ activities, onOrgChange, onRepoChange }: OrgRepoFiltersProps) {
    const [mounted, setMounted] = useState(false)
    const [selectedOrg, setSelectedOrg] = useState('ALL')
    const [selectedRepo, setSelectedRepo] = useState('ALL')

    useEffect(() => {
        setMounted(true)
    }, [])

    if (!mounted) return null

    const allOrgs = Array.from(new Set(activities.map(a => a.repoName.split('/')[0]).filter(Boolean))).sort()
    const allRepos = selectedOrg === 'ALL'
        ? Array.from(new Set(activities.map(a => a.repoName).filter(Boolean))).sort()
        : Array.from(new Set(activities.filter(a => a.repoName.startsWith(selectedOrg + '/')).map(a => a.repoName))).sort()

    const handleOrgChange = (org: string) => {
        setSelectedOrg(org)
        setSelectedRepo('ALL')
        onOrgChange(org)
        onRepoChange('ALL')
    }

    const handleRepoChange = (repo: string) => {
        setSelectedRepo(repo)
        onRepoChange(repo)
    }

    return (
        <div className="flex items-center gap-3 mb-4 text-sm flex-wrap">
            <div className="flex items-center gap-2">
                <label className="text-gray-400 whitespace-nowrap">Organization:</label>
                <select
                    value={selectedOrg}
                    onChange={(e) => handleOrgChange(e.target.value)}
                    className="px-3 py-1.5 rounded bg-white/5 border border-white/10 text-white hover:bg-white/10 transition-all cursor-pointer"
                >
                    <option value="ALL">All</option>
                    {allOrgs.map(org => (
                        <option key={org} value={org}>{org}</option>
                    ))}
                </select>
            </div>

            {selectedOrg !== 'ALL' && allRepos.length > 0 && (
                <div className="flex items-center gap-2">
                    <label className="text-gray-400 whitespace-nowrap">Repository:</label>
                    <select
                        value={selectedRepo}
                        onChange={(e) => handleRepoChange(e.target.value)}
                        className="px-3 py-1.5 rounded bg-white/5 border border-white/10 text-white hover:bg-white/10 transition-all cursor-pointer"
                    >
                        <option value="ALL">All</option>
                        {allRepos.map(repo => (
                            <option key={repo} value={repo}>{repo.split('/')[1] || repo}</option>
                        ))}
                    </select>
                </div>
            )}
        </div>
    )
}
