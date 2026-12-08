import { useState, useEffect } from 'react'

function AddJobForm({ onClose, onSubmit, initialData }) {

    const [formData, setFormData] = useState({
        companyName: '',
        role: '',
        location: '',
        status: 'Applied',
        applicationDate: '',
        jobUrl: '',
        notes: ''
    })

    useEffect(() => {
        setFormData({
            companyName: initialData?.companyName || '',
            role: initialData?.role || '',
            location: initialData?.location || '',
            status: initialData?.status || 'Applied',
            applicationDate: initialData?.applicationDate || '',
            jobUrl: initialData?.jobUrl || '',
            notes: initialData?.notes || ''
        })
    }, [initialData])

    const isEditing = Boolean(initialData)

    const handleChange = (e) => {
        const { name, value } = e.target

        setFormData({
            ...formData,
            [name]: value
        })
    }

    // Form validation and submission
    const handleSubmit = (e) => {
        e.preventDefault()

        if (!formData.companyName.trim()) {
            alert('Please enter company name.')
            return
        }

        if (!formData.role.trim()) {
            alert('Please enter job role.')
            return
        }

        onSubmit({
            ...formData,
            companyName: formData.companyName.trim(),
            role: formData.role.trim()
        })
    }

    return (
        <div className="form-container">

            <h2>{isEditing ? 'Edit Application' : 'Add New Application'}</h2>

            <form onSubmit={handleSubmit}>

                <label>Company Name</label>
                <input
                    type="text"
                    name="companyName"
                    value={formData.companyName}
                    onChange={handleChange}
                    required
                />

                <label>Job Role</label>
                <input
                    type="text"
                    name="role"
                    value={formData.role}
                    onChange={handleChange}
                    required
                />

                <label>Location</label>
                <input
                    type="text"
                    name="location"
                    value={formData.location}
                    onChange={handleChange}
                />

                <label>Status</label>
                <select
                    name="status"
                    value={formData.status}
                    onChange={handleChange}
                >
                    <option value="Applied">Applied</option>
                    <option value="Interview">Interview</option>
                    <option value="Selected">Selected</option>
                    <option value="Rejected">Rejected</option>
                </select>

                <label>Application Date</label>
                <input
                    type="date"
                    name="applicationDate"
                    value={formData.applicationDate}
                    onChange={handleChange}
                />

                <label>Job URL</label>
                <input
                    type="url"
                    name="jobUrl"
                    value={formData.jobUrl}
                    onChange={handleChange}
                />

                <label>Notes</label>
                <textarea
                    name="notes"
                    value={formData.notes}
                    onChange={handleChange}
                />

                <div className="form-actions">
                    <button type="submit">
                        {isEditing ? 'Update Application' : 'Save Application'}
                    </button>

                    <button type="button" onClick={onClose}>
                        Cancel
                    </button>
                </div>

            </form>
        </div>
    )
}

export default AddJobForm