import React, { useEffect, useState } from 'react';
import axios from 'axios';

function ReportHistory({ refreshTrigger }) {
    const [reports, setReports] = useState([]);
    const [searchQuery, setSearchQuery] = useState(""); // 1. New State for Search

    // Fetch reports whenever the list updates
    useEffect(() => {
        axios.get('http://localhost:5000/api/reports')
            .then(res => setReports(res.data))
            .catch(err => console.error(err));
    }, [refreshTrigger]);

    const deleteReport = async (id) => {
        if(window.confirm("Delete this case record permanently?")) {
            await axios.delete(`http://localhost:5000/api/reports/${id}`);
            setReports(reports.filter(r => r._id !== id));
        }
    };

    // 2. Filter Logic: Show report if Case A OR Case B matches the search text
    const filteredReports = reports.filter(report => 
        report.caseA.toLowerCase().includes(searchQuery.toLowerCase()) ||
        report.caseB.toLowerCase().includes(searchQuery.toLowerCase())
    );

    return (
        <div className="card no-print">
            <div className="card-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
                <h3>🗄️ Case Database (History)</h3>
                
                {/* 3. The Search Bar Input */}
                <input 
                    type="text" 
                    placeholder="🔍 Search Case ID..." 
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    style={{ 
                        width: '250px', 
                        padding: '8px 12px', 
                        fontSize: '0.9rem', 
                        border: '1px solid var(--primary)',
                        background: 'var(--input-bg)',
                        color: 'var(--text-color)'
                    }}
                />
            </div>
            
            <div className="card-body">
                {reports.length === 0 ? (
                    <p style={{ textAlign: 'center', color: '#94a3b8' }}>No case files found.</p>
                ) : filteredReports.length === 0 ? (
                    <p style={{ textAlign: 'center', color: '#f87171' }}>No matching cases found.</p>
                ) : (
                    <table style={{ width: '100%', borderCollapse: 'collapse', color: 'var(--text-color)' }}>
                        <thead>
                            <tr style={{ borderBottom: '2px solid var(--primary)', textAlign: 'left' }}>
                                <th style={{ padding: '10px' }}>Date</th>
                                <th>Case A</th>
                                <th>Case B</th>
                                <th>Result</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {/* 4. Map through the FILTERED list, not the full list */}
                            {filteredReports.map(report => (
                                <tr key={report._id} style={{ borderBottom: '1px solid var(--card-border)' }}>
                                    <td style={{ padding: '10px' }}>{new Date(report.date).toLocaleDateString()}</td>
                                    <td>{report.caseA}</td>
                                    <td>{report.caseB}</td>
                                    <td>
                                        <span style={{ 
                                            padding: '4px 8px', 
                                            borderRadius: '4px',
                                            background: report.status === 'MATCH' ? 'rgba(34, 197, 94, 0.2)' : 'rgba(239, 68, 68, 0.2)',
                                            color: report.status === 'MATCH' ? '#4ade80' : '#f87171',
                                            fontWeight: 'bold',
                                            fontSize: '0.85rem'
                                        }}>
                                            {report.status} ({report.score.toFixed(1)}%)
                                        </span>
                                    </td>
                                    <td>
                                        <button 
                                            onClick={() => deleteReport(report._id)}
                                            className="btn-delete"
                                            style={{ width: 'auto', padding: '5px 10px', marginTop: 0, fontSize: '0.8rem' }}
                                        >
                                            🗑
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>
        </div>
    );
}

export default ReportHistory;