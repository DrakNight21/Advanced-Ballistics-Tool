import React, { useState } from 'react';
import axios from 'axios';

function Upload({ onUploadSuccess }) {
    const [caseId, setCaseId] = useState('');
    const [file, setFile] = useState(null);

    const handleUpload = async () => {
        if (!file || !caseId) return alert("Please enter Case ID and select a file");

        const formData = new FormData();
        formData.append('caseId', caseId);
        formData.append('evidenceImage', file);

        try {
            await axios.post('http://localhost:5000/api/evidence', formData);
            alert("Upload Successful!");
            
            // 1. Refresh the Dropdown List
            if (onUploadSuccess) onUploadSuccess();

            // 2. CLEAR THE FORM FIELDS
            setCaseId('');           // Clear text box
            setFile(null);           // Clear state
            document.getElementById('fileInput').value = ''; // Clear the actual file picker
            
        } catch (err) {
            console.error(err);
            alert("Upload Failed");
        }
    };

    return (
        <div className="card upload-section no-print">
            <div className="card-header">
                <h3>📁 Evidence Locker</h3>
            </div>
            <div className="card-body">
                <div className="input-group">
                    <label>Case ID</label>
                    <input 
                        type="text" 
                        placeholder="e.g., CASE-001" 
                        value={caseId} // Bind value to state so we can clear it
                        onChange={e => setCaseId(e.target.value)} 
                    />
                </div>
                <div className="input-group">
                    <label>Evidence Image</label>
                    <input 
                        id="fileInput" // Added ID to find it easily
                        type="file" 
                        className="file-input"
                        onChange={e => setFile(e.target.files[0])} 
                    />
                </div>
                <button className="btn btn-primary" onClick={handleUpload}>
                    ⬆ Upload to Database
                </button>
            </div>
        </div>
    );
}

export default Upload;