import { useEffect, useState } from 'react'
import './App.css'
import AddJobForm from './AddJobForm'

const API_URL = 'https://careercue-l21f.onrender.com/api/jobs'

function App() {
  const [jobs, setJobs] = useState([])
  const [error, setError] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [editingJob, setEditingJob] = useState(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')
  const [sortOrder, setSortOrder] = useState('newest')
  const [successMessage, setSuccessMessage] = useState('')
  const [errorMessage, setErrorMessage] = useState('')
  const [activePage, setActivePage] = useState('home')
  const [selectedCompany, setSelectedCompany] = useState(null)

  // Fetch existing applications
  const fetchJobs = () => {
    fetch(API_URL)
        .then(response => {
          if (!response.ok) {
            throw new Error('Failed to fetch applications')
          }
          return response.json()
        })
        .then(data => {
          setJobs(data.content)
          setError('')
        })
        .catch(error => {
          console.error('Error fetching applications:', error)
          setError('Could not load applications. Check whether the backend is running.')
        })
  }

  // Search filtering logic
  const filteredJobs = jobs.filter(job => {
    const matchesSearch =
        (job.companyName || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (job.role || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (job.location || '').toLowerCase().includes(searchTerm.toLowerCase())

    const matchesStatus =
        statusFilter === 'All' || job.status === statusFilter

    return matchesSearch && matchesStatus
  })
      //sorting logic
  const sortedJobs = [...filteredJobs].sort((a, b) => {
    if (sortOrder === 'newest') {
      return new Date(b.applicationDate || 0) - new Date(a.applicationDate || 0)
    }

    if (sortOrder === 'oldest') {
      return new Date(a.applicationDate || 0) - new Date(b.applicationDate || 0)
    }

    if (sortOrder === 'companyAsc') {
      return (a.companyName || '').localeCompare(b.companyName || '')
    }

    if (sortOrder === 'companyDesc') {
      return (b.companyName || '').localeCompare(a.companyName || '')
    }

    return 0
  })
  // Group applications by company
  const companies = Object.values(
      jobs.reduce((acc, job) => {
        const name = (job.companyName || '').trim()

        if (!name) return acc

        if (!acc[name]) {
          acc[name] = {
            name,
            applications: [],
            roles: new Set()
          }
        }

        acc[name].applications.push(job)
        acc[name].roles.add(job.role)

        return acc
      }, {})
  )
  // Insights calculations
  const totalApplications = jobs.length

  const interviewCount = jobs.filter(
      job => job.status === 'Interview'
  ).length

  const selectedCount = jobs.filter(
      job => job.status === 'Selected'
  ).length

  const rejectedCount = jobs.filter(
      job => job.status === 'Rejected'
  ).length

  const interviewRate = totalApplications
      ? ((interviewCount / totalApplications) * 100).toFixed(1)
      : 0

  const selectionRate = totalApplications
      ? ((selectedCount / totalApplications) * 100).toFixed(1)
      : 0

  const rejectionRate = totalApplications
      ? ((rejectedCount / totalApplications) * 100).toFixed(1)
      : 0
  // Monthly application trends (last 6 months)
  const applicationTrends = Array.from({ length: 6 }, (_, index) => {
    const date = new Date()
    date.setDate(1)
    date.setMonth(date.getMonth() - (5 - index))

    const month = date.getMonth()
    const year = date.getFullYear()

    const count = jobs.filter(job => {
      if (!job.applicationDate) return false

      const jobDate = new Date(job.applicationDate + 'T00:00:00')

      return (
          jobDate.getMonth() === month &&
          jobDate.getFullYear() === year
      )
    }).length

    return {
      month: date.toLocaleDateString('en-US', { month: 'short' }),
      count
    }
  })
  const maxTrendCount = Math.max(
      ...applicationTrends.map(item => item.count),
      1
  )

  useEffect(() => {
    fetchJobs()
  }, [])

  // Add or Update application
  const handleAddJob = async (formData) => {
    try {
      const payload = { ...formData }

      if (!payload.applicationDate) {
        delete payload.applicationDate
      }

      const isEditing = Boolean(editingJob)

      const response = await fetch(
          isEditing ? `${API_URL}/${editingJob.id}` : API_URL,
          {
            method: isEditing ? 'PUT' : 'POST',
            headers: {
              'Content-Type': 'application/json'
            },
            body: JSON.stringify(payload)
          }
      )

      if (!response.ok) {
        throw new Error('Failed to save application')
      }

      setShowForm(false)
      setEditingJob(null)

      setSuccessMessage(
          isEditing
              ? 'Application updated successfully!'
              : 'Application added successfully!'
      )

      fetchJobs()

      setTimeout(() => {
        setSuccessMessage('')
      }, 3000)

    } catch (error) {
      console.error('Error saving application:', error)

      setErrorMessage('Could not save application.')

      setTimeout(() => {
        setErrorMessage('')
      }, 3000)
    }
  }
  // Delete application
  const handleDeleteJob = async (id) => {
    const confirmDelete = window.confirm(
        'Are you sure you want to delete this application?'
    )

    if (!confirmDelete) return

    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: 'DELETE'
      })

      if (!response.ok) {
        throw new Error('Failed to delete application')
      }

      setJobs(prevJobs => prevJobs.filter(job => job.id !== id))

    } catch (error) {
      console.error('Error deleting application:', error)
      alert('Could not delete application.')
    }
  }

  return (
      <div className="app">

        <aside className="sidebar">
          <div className="brand">
            <div className="brand-mark">J</div>

            <div>
              <h2 className="logo">JobTrack<span>.</span></h2>
              <p className="brand-tagline">Your career, organised.</p>
            </div>
          </div>
          <nav>
            <a href="#home"
               className={activePage === 'home' ? 'active' : ''}
               onClick={() => setActivePage('home')}>
              Home
            </a>

            <a href="#applications"
               className={activePage === 'applications' ? 'active' : ''}
               onClick={() => setActivePage('applications')}>
              My Applications
            </a>

            <a href="#companies"
               className={activePage === 'companies' ? 'active' : ''}
               onClick={() => setActivePage('companies')}>
              Companies
            </a>

            <a href="#insights"
               className={activePage === 'insights' ? 'active' : ''}
               onClick={() => setActivePage('insights')}>
              Insights
            </a>

            <a href="#settings"
               className={activePage === 'settings' ? 'active' : ''}
               onClick={() => setActivePage('settings')}>
              Settings
            </a>
          </nav>
        </aside>

        <main className="main-content">
          {successMessage && (
              <div className="success-message">
                {successMessage}
              </div>
          )}
          {errorMessage && (
              <div className="error-message">
                {errorMessage}
              </div>
          )}

          {showForm && (
              <AddJobForm
                  onClose={() => {
                    setShowForm(false)
                    setEditingJob(null)
                  }}
                  onSubmit={handleAddJob}
                  initialData={editingJob}
              />
          )}

          <header className="topbar">
            {activePage === 'home' && (
                <div>
                  <h1>Home</h1>
                  <p>Your job search at a glance.</p>
                </div>
            )}

            {activePage !== 'settings' && (
                <button className="add-button" onClick={() => { setEditingJob(null); setShowForm(true) }}>
                  + Add Application
                </button>
            )}
          </header>

          {/* Dashboard Statistics */}
          {activePage === 'home' && (
              <section className="home-dashboard">

                <div className="stats">
                  <div className="stat-card">
                    <p>Total Applications</p>
                    <h2>{jobs.length}</h2>
                  </div>

                  <div className="stat-card">
                    <p>Interviews</p>
                    <h2>{jobs.filter(job => job.status === 'Interview').length}</h2>
                  </div>

                  <div className="stat-card">
                    <p>Offers</p>
                    <h2>{jobs.filter(job => job.status === 'Selected').length}</h2>
                  </div>

                  <div className="stat-card">
                    <p>Rejected</p>
                    <h2>{jobs.filter(job => job.status === 'Rejected').length}</h2>
                  </div>
                </div>

                <div className="home-lower-grid">

                  <div className="recent-applications">
                    <h3>Recent Applications</h3>
                    <p>Your latest job applications.</p>

                    {jobs.length === 0 ? (
                        <p>No applications yet.</p>
                    ) : (
                        [...jobs]
                            .sort((a, b) =>
                                new Date(b.applicationDate) - new Date(a.applicationDate)
                            )
                            .slice(0, 5)
                            .map(job => (
                                <div className="recent-job-row" key={job.id}>
                                  <div>
                                    <h4>{job.companyName}</h4>
                                    <p>{job.role}</p>
                                  </div>
                                  <span className={`home-status ${job.status.toLowerCase()}`}>
                  {job.status}
                </span>
                                </div>
                            ))
                    )}
                  </div>

                  <div className="home-overview">
                    <h3>Application Overview</h3>
                    <p>Track your application progress.</p>

                    {['Applied', 'Interview', 'Selected', 'Rejected'].map(status => {
                      const count = jobs.filter(job => job.status === status).length;
                      const percentage = jobs.length
                          ? (count / jobs.length) * 100
                          : 0;

                      return (
                          <div className="home-progress-item" key={status}>
                            <div className="home-progress-info">
                              <span>{status}</span>
                              <span>{count}</span>
                            </div>
                            <div className="home-progress-track">
                              <div
                                  className={`home-progress-fill ${status.toLowerCase()}`}
                                  style={{ width: `${percentage}%` }}
                              />
                            </div>
                          </div>
                      );
                    })}
                  </div>

                </div>
              </section>
          )}

          {/* Applications Section */}
          {activePage === 'applications' && (
              <section className="applications" id="applications">

            <div className="section-heading">
              <div>
                <h2>My Applications</h2>
                <p>Keep track of your applications in one place.</p>
              </div>

              {/* Search Input */}
              <input
                  type="text"
                  className="search-input"
                  placeholder="Search company, role or location..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
              />
              <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
              >
                <option value="All">All Statuses</option>
                <option value="Applied">Applied</option>
                <option value="Interview">Interview</option>
                <option value="Rejected">Rejected</option>
                <option value="Selected">Selected</option>
              </select>
              {/* Sorting Dropdown — YAHAN INSERT KARNA HAI */}
              <select
                  value={sortOrder}
                  onChange={(e) => setSortOrder(e.target.value)}
              >
                <option value="newest">Newest First</option>
                <option value="oldest">Oldest First</option>
                <option value="companyAsc">Company A–Z</option>
                <option value="companyDesc">Company Z–A</option>
              </select>
            </div>

            {error && <p>{error}</p>}

            {!error && jobs.length === 0 && (
                <div className="empty-state">
                  <h3>No applications yet</h3>
                  <p>Your job applications will appear here.</p>
                </div>
            )}

            {!error && jobs.length > 0 && filteredJobs.length === 0 && (
                <div className="empty-state">
                  <h3>No matching applications</h3>
                  <p>Try searching with another company, role or location.</p>
                </div>
            )}

            {/* Applications Table */}
            {sortedJobs.length > 0 && (
                <div className="table-container">
                  <table className="applications-table">

                    <thead>
                    <tr>
                      <th>Company</th>
                      <th>Position</th>
                      <th>Location</th>
                      <th>Applied Date</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                    </thead>

                    <tbody>
                    {sortedJobs.map(job => (
                        <tr key={job.id}>

                          <td className="company-name">
                            {job.companyName}
                          </td>

                          <td>{job.role}</td>

                          <td>{job.location || '—'}</td>

                          <td>{job.applicationDate || '—'}</td>

                          <td>
                                                <span className={`status-badge ${job.status.toLowerCase()}`}>
                                                    {job.status}
                                                </span>
                          </td>

                          <td>
                            <button
                                className="action-button"
                                onClick={() => {
                                  setEditingJob(job)
                                  setShowForm(true)
                                }}
                            >
                              Edit
                            </button>

                            <button
                                className="action-button delete"
                                onClick={() => handleDeleteJob(job.id)}
                            >
                              Delete
                            </button>
                          </td>

                        </tr>
                    ))}
                    </tbody>

                  </table>
                </div>
            )}

              </section>
          )}
          {/* Companies Section */}
          {activePage === 'companies' && (
              <section className="companies-section">
                <div className="section-heading">
                  <div>
                    <h2>Companies</h2>
                    <p>Explore the companies you've applied to.</p>
                  </div>
                </div>
                {selectedCompany && (
                    <div className="company-details">
                      <button onClick={() => setSelectedCompany(null)}>
                        ← Back to Companies
                      </button>

                      <h2>{selectedCompany.name}</h2>

                      <p>
                        Total Applications: {selectedCompany.applications.length}
                      </p>

                      <h3>Application History</h3>

                      {selectedCompany.applications.map(job => (
                          <div className="company-job-card" key={job.id}>
                            <h4>{job.role}</h4>
                            <p>Location: {job.location || 'Not specified'}</p>
                            <p>Status: {job.status}</p>
                            <p>Applied on: {job.applicationDate || 'Not specified'}</p>
                            {job.jobUrl && (
                                <a href={job.jobUrl} target="_blank" rel="noreferrer">
                                  View Job Posting
                                </a>
                            )}
                          </div>
                      ))}
                    </div>
                )}

                {!selectedCompany && (
                    <div className="companies-grid">
                  {companies.map(company => (
                      <div
                          className="company-card"
                          key={company.name}
                          onClick={() => setSelectedCompany(company)}
                          style={{ cursor: 'pointer' }}
                      >
                        <h3>{company.name}</h3>

                        <p>
                          Applications: {company.applications.length}
                        </p>

                        <p>
                          Positions: {[...company.roles].join(', ')}
                        </p>

                        <p>
                          Status: {company.applications
                            .map(job => job.status)
                            .join(', ')}
                        </p>

                        <span>View Details →</span>
                      </div>
                  ))}
                    </div>
                )}

                {!selectedCompany && companies.length === 0 && (
                    <div className="empty-state">
                      <h3>No companies yet</h3>
                      <p>Add applications to see your companies here.</p>
                    </div>
                )}
              </section>
          )}
          {/* Insights Section */}
          {activePage === 'insights' && (
              <section className="insights-section">

                <div className="section-heading">
                  <div>
                    <h2>Job Search Insights</h2>
                    <p>Understand your job search performance.</p>
                  </div>
                </div>

                <div className="stats">

                  <div className="stat-card">
                    <p>Total Applications</p>
                    <h2>{totalApplications}</h2>
                  </div>

                  <div className="stat-card">
                    <p>Interview Rate</p>
                    <h2>{interviewRate}%</h2>
                  </div>

                  <div className="stat-card">
                    <p>Selection Rate</p>
                    <h2>{selectionRate}%</h2>
                  </div>

                  <div className="stat-card">
                    <p>Rejection Rate</p>
                    <h2>{rejectionRate}%</h2>
                  </div>

                </div>
                <div className="insights-grid">
                <div className="status-distribution">
                  <h2>Application Status Distribution</h2>
                  <p>See how your applications are progressing.</p>

                  {['Applied', 'Interview', 'Selected', 'Rejected'].map(status => {
                    const count = jobs.filter(
                        job => job.status === status
                    ).length

                    const percentage = totalApplications
                        ? (count / totalApplications) * 100
                        : 0

                    return (
                        <div className="status-item" key={status}>
                          <div className="status-info">
                            <span>{status}</span>
                            <span>{count} ({percentage.toFixed(1)}%)</span>
                          </div>

                          <div className="progress-track">
                            <div
                                className={`progress-fill ${status.toLowerCase()}`}
                                style={{ width: `${percentage}%` }}
                            ></div>
                          </div>
                        </div>
                    )
                  })}
                </div>
                <div className="application-trends">
                  <h2>Application Activity</h2>
                  <p>Applications submitted over the last six months.</p>

                  <div className="trend-chart">
                    {applicationTrends.map((item, index) => (
                        <div className="trend-column" key={`${item.month}-${index}`}>
                          <span className="trend-count">{item.count}</span>

                          <div className="trend-bar-track">
                            <div
                                className="trend-bar"
                                style={{
                                  height: `${(item.count / maxTrendCount) * 100}%`
                                }}
                            ></div>
                          </div>

                          <span className="trend-month">{item.month}</span>
                        </div>
                    ))}
                  </div>
                </div>
                </div>

              </section>
          )}
          {activePage === 'settings' && (
              <section className="settings-section">

                <div className="section-heading">
                  <div>
                    <h2>Settings</h2>
                    <p>Your JobTrack workspace at a glance.</p>
                  </div>
                </div>

                <div className="settings-overview">
                  <div className="settings-card">
                    <span className="settings-label">YOUR WORKSPACE</span>
                    <h3>Application Overview</h3>

                    <div className="settings-info-row">
                      <span>Total Applications</span>
                      <strong>{jobs.length}</strong>
                    </div>

                    <div className="settings-info-row">
                      <span>Companies Tracked</span>
                      <strong>{companies.length}</strong>
                    </div>

                    <div className="settings-info-row">
                      <span>Interviews</span>
                      <strong>{jobs.filter(job => job.status === 'Interview').length}</strong>
                    </div>
                  </div>

                  <div className="settings-card about-card">
                    <span className="settings-label">ABOUT THE PROJECT</span>
                    <h3>JobTrack.</h3>
                    <h4>Your career, organised.</h4>
                    <p>
                      JobTrack helps you organise job applications,
                      monitor progress and keep track of your career journey.
                    </p>
                    <span className="version-label">Version 1.0 · Personal Project</span>
                  </div>
                </div>

              </section>
          )}
        </main>
      </div>
  )
}

export default App