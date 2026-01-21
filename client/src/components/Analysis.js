import React, { useState, useEffect } from 'react';
import axios from 'axios';

function Analysis({ onSave,refreshTrigger}) {
    const [evidenceList, setEvidenceList] = useState([]);
    const [img1, setImg1] = useState(null);
    const [img2, setImg2] = useState(null);
    const [result, setResult] = useState(null);

    // 1. Fetch images from backend on load
    useEffect(() => {
        fetchEvidence();
    }, [refreshTrigger]);

    const fetchEvidence = async () => {
        try {
            const res = await axios.get('http://localhost:5000/api/evidence');
            setEvidenceList(res.data);
        } catch (err) {
            console.error("Error fetching data:", err);
        }
    };

    // 2. Logic to Delete a Case
    const deleteCase = async (selectedImageUrl, setSelection) => {
        if (!selectedImageUrl) return alert("Please select a case to delete first.");

        // Find the hidden ID of the selected image
        const caseToDelete = evidenceList.find(ev => ev.imageUrl === selectedImageUrl);
        if (!caseToDelete) return;

        // Confirm with the user
        if (window.confirm(`Are you sure you want to delete Case: ${caseToDelete.caseId}?`)) {
            try {
                // Send DELETE request to backend
                await axios.delete(`http://localhost:5000/api/evidence/${caseToDelete._id}`);
                alert("Case deleted!");

                // Refresh the list and clear selection
                fetchEvidence();
                setSelection(null); 
            } catch (error) {
                console.error(error);
                alert("Failed to delete case.");
            }
        }
    };

    // 3. Logic to Compare Images (Resemble.js)
    const compareImages = () => {
        if (!img1 || !img2) return alert("Select two images first!");

        // 1. Configure the library (Safe global setting)
        // This handles the colors and transparency safely
        window.resemble.outputSettings({
            errorColor: { red: 255, green: 0, blue: 255 }, // Pink
            errorType: 'movement',
            transparency: 0.3,
            largeImageThreshold: 1200
        });

        // 2. Run the comparison
        // We removed .scaleToSameSize() to prevent the crash.
        // If the backend CORS fix is working, this will now work perfectly.
        window.resemble(img1)
            .compareTo(img2)
            .ignoreAntialiasing()
            .onComplete(data => {
                console.log("Analysis Result:", data); // Check console to see if it worked
                setResult(data); 
            });
    };
    const saveToDatabase = async () => {
        if (!result) return;
        
        // Find the Case Names (Case IDs) instead of just URLs
        const caseAName = evidenceList.find(e => e.imageUrl === img1)?.caseId || "Unknown";
        const caseBName = evidenceList.find(e => e.imageUrl === img2)?.caseId || "Unknown";
        const isMatch = result.misMatchPercentage < 20;

        const reportData = {
            caseA: caseAName,
            caseB: caseBName,
            mismatch: result.misMatchPercentage,
            score: 100 - result.misMatchPercentage,
            status: isMatch ? "MATCH" : "NO MATCH"
        };

        try {
            await axios.post('http://localhost:5000/api/reports', reportData);
            alert("Case Report Saved to Database!");
            if (onSave) onSave(); // Tell App.js to refresh the table
        } catch (err) {
            console.error(err);
            alert("Error saving report.");
        }
    };

    return (
        <div className="card analysis-section">
            <div className="card-header">
                <h3>🔬 Ballistics Lab</h3>
            </div>
            
            <div className="card-body">
                {/* --- Image Selector Area --- */}
                <div className="selector-area">
                    {/* LEFT COLUMN: Bullet A */}
                    <div className="selection-box">
                        <h4>Bullet A (Crime Scene)</h4>
                        <select onChange={(e) => { setImg1(e.target.value); setResult(null); }} value={img1 || ""}>
                            <option value="">Select Evidence...</option>
                            {evidenceList.map(ev => (
                                <option key={ev._id} value={ev.imageUrl}>{ev.caseId}</option>
                            ))}
                        </select>
                        {img1 && (
                            <div className="preview-container">
                                <img src={img1} alt="A" />
                                <button className="btn-delete" onClick={() => deleteCase(img1, setImg1)}>
                                    🗑 Remove Case
                                </button>
                            </div>
                        )}
                    </div>

                    {/* RIGHT COLUMN: Bullet B */}
                    <div className="selection-box">
                        <h4>Bullet B (Test Fire)</h4>
                        <select onChange={(e) => { setImg2(e.target.value); setResult(null); }} value={img2 || ""}>
                            <option value="">Select Evidence...</option>
                            {evidenceList.map(ev => (
                                <option key={ev._id} value={ev.imageUrl}>{ev.caseId}</option>
                            ))}
                        </select>
                        {img2 && (
                            <div className="preview-container">
                                <img src={img2} alt="B" />
                                <button className="btn-delete" onClick={() => deleteCase(img2, setImg2)}>
                                    🗑 Remove Case
                                </button>
                            </div>
                        )}
                    </div>
                </div>

                {/* --- Action Button --- */}
                <button className="btn btn-action" onClick={compareImages}>
                    🔍 Run Ballistics Analysis
                </button>

                {/* --- Results Section --- */}
                {result && (
                    <div id="printable-report" style={{ marginTop: '30px', borderTop: '2px solid #334155', paddingTop: '20px' }}>
                        <h3 style={{ color: '#38bdf8' }}>📊 Analysis Result</h3>
                        
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '20px' }}>
                            <div>
                                <p><strong>Mismatch Percentage:</strong> {result.misMatchPercentage}%</p>
                                <p><strong>Similarity Score:</strong> {(100 - result.misMatchPercentage).toFixed(2)}%</p>
                            </div>
                            
                            {/* Forensic Status Logic */}
                            <div style={{ 
                                padding: '15px', 
                                fontWeight: 'bold', 
                                textAlign: 'center',
                                borderRadius: '8px',
                                background: result.misMatchPercentage < 20 ? 'rgba(34, 197, 94, 0.2)' : 'rgba(239, 68, 68, 0.2)', 
                                color: result.misMatchPercentage < 20 ? '#4ade80' : '#f87171',
                                border: result.misMatchPercentage < 20 ? '1px solid #22c55e' : '1px solid #ef4444'
                            }}>
                                STATUS: {result.misMatchPercentage < 20 
                                    ? "✅ POSITIVE MATCH DETECTED" 
                                    : "❌ NO MATCH / INCONCLUSIVE"}
                            </div>
                        </div>

                        <p style={{ color: '#94a3b8', fontStyle: 'italic' }}>(Visualizing differences in Pink)</p>
                        <img src={result.getImageDataUrl()} alt="diff" style={{ width: '100%', borderRadius: '8px', border: '2px solid #475569' }} />

                        {/* Print Button (Hidden automatically by CSS when printing) */}
                        <div className="no-print" style={{ display: 'flex', gap: '10px', marginTop: '20px' }}>
                    <button 
                        onClick={() => window.print()} 
                        className="btn-primary" 
                        style={{ marginTop: 0, background: '#10b981' }} 
                    >
                        🖨️ Print PDF
                    </button>
                    
                    <button 
                        onClick={saveToDatabase} 
                        className="btn-primary"
                        style={{ marginTop: 0 }}
                    >
                        💾 Save to DB
                    </button>
                </div>
                    </div>
                    
                )}
            </div>
        </div>
    );
}

export default Analysis;