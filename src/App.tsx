import { useState, useEffect } from 'react';
import './App.css';

const initialForm = {
  call_date: '',
  call_time: '',
  caller_name: '',
  phone_number: '',
  company_name: '',
  industry: '',
  service_requested: '',
  number_of_pax: '',
  origin: '',
  destination: '',
  source: '',
  received_by: '',
  customer_response: '',
  alasan_no_response: '',
  remarks: '',
};

function Dashboard() {
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [search, setSearch] = useState('');
  const [calls, setCalls] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchCalls = async () => {
    setLoading(true);
    let url = `http://localhost:4000/api/calls?date=${date}`;
    if (search) url += `&search=${encodeURIComponent(search)}`;
    const res = await fetch(url);
    const data = await res.json();
    setCalls(data);
    setLoading(false);
  };

  useEffect(() => { fetchCalls(); }, [date, search]);

  return (
    <div className="dashboard">
      <h2>Dashboard - Incoming Calls ({date})</h2>
      <div className="dashboard-controls">
        <input type="date" value={date} onChange={e => setDate(e.target.value)} />
        <input type="text" placeholder="Search..." value={search} onChange={e => setSearch(e.target.value)} />
        <button onClick={fetchCalls}>Refresh</button>
      </div>
      {loading ? <p>Loading...</p> : (
        <table className="calls-table">
          <thead>
            <tr>
              <th>Time</th>
              <th>Caller</th>
              <th>Phone</th>
              <th>Company</th>
              <th>Industry</th>
              <th>Service</th>
              <th>Pax</th>
              <th>Origin</th>
              <th>Destination</th>
              <th>Source</th>
              <th>Received By</th>
              <th>Response</th>
              <th>No Response Reason</th>
              <th>Remarks</th>
            </tr>
          </thead>
          <tbody>
            {calls.filter(call => call.customer_response === 'Response').length === 0 ? (
              <tr><td colSpan={14}>No calls found.</td></tr>
            ) : calls.filter(call => call.customer_response === 'Response').map(call => (
              <tr key={call.id}>
                <td>{call.call_time}</td>
                <td>{call.caller_name}</td>
                <td>{call.phone_number}</td>
                <td>{call.company_name}</td>
                <td>{call.industry}</td>
                <td>{call.service_requested}</td>
                <td>{call.number_of_pax}</td>
                <td>{call.origin}</td>
                <td>{call.destination}</td>
                <td>{call.source}</td>
                <td>{call.received_by}</td>
                <td>{call.customer_response}</td>
                <td>{call.alasan_no_response}</td>
                <td>{call.remarks}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

function App() {
  const [form, setForm] = useState(initialForm);
  const [message, setMessage] = useState('');

  const industryOptions = [
    'mining', 'agriculture', 'Oil & gas', 'tourism', 'medical', 'real estate', 'other', 'unidentified'
  ];
  const serviceOptions = [
    'spot charter', 'heli experience', 'ACM', 'Medevac', 'Cargo', 'Aerial Shoot', 'Project'
  ];
  const sourceOptions = [
    'Social Media', 'Ads', 'Referral', 'Website', 'Sales'
  ];
  const receivedByOptions = [
    'Alpha', 'Braco'
  ];
  const customerResponseOptions = [
    'Response', 'No Response'
  ];

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage('');
    try {
      const res = await fetch('http://localhost:4000/api/calls', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          number_of_pax: form.number_of_pax ? parseInt(form.number_of_pax) : null,
        }),
      });
      if (res.ok) {
        setMessage('Call record added!');
        setForm(initialForm);
      } else {
        setMessage('Failed to add call record.');
      }
    } catch (err) {
      setMessage('Error connecting to server.');
    }
  };

  return (
    <div className="container">
      <h1>Call Center Data Entry</h1>
      <form onSubmit={handleSubmit} className="call-form">
        <div className="form-row">
          <label>Date: <input type="date" name="call_date" value={form.call_date} onChange={handleChange} required /></label>
          <label>Time: <input type="time" name="call_time" value={form.call_time} onChange={handleChange} required /></label>
        </div>
        <div className="form-row">
          <label>Caller Name: <input name="caller_name" value={form.caller_name} onChange={handleChange} required /></label>
          <label>Phone Number: <input name="phone_number" value={form.phone_number} onChange={handleChange} required /></label>
        </div>
        <div className="form-row">
          <label>Company Name: <input name="company_name" value={form.company_name} onChange={handleChange} /></label>
          <label>Industry:
            <select name="industry" value={form.industry} onChange={handleChange} required>
              <option value="">Select...</option>
              {industryOptions.map(opt => <option key={opt} value={opt}>{opt}</option>)}
            </select>
          </label>
        </div>
        <div className="form-row">
          <label>Service Requested:
            <select name="service_requested" value={form.service_requested} onChange={handleChange} required>
              <option value="">Select...</option>
              {serviceOptions.map(opt => <option key={opt} value={opt}>{opt}</option>)}
            </select>
          </label>
          <label>Number of Pax: <input name="number_of_pax" value={form.number_of_pax} onChange={handleChange} type="number" min="1" /></label>
        </div>
        <div className="form-row">
          <label>Origin: <input name="origin" value={form.origin} onChange={handleChange} /></label>
          <label>Destination: <input name="destination" value={form.destination} onChange={handleChange} /></label>
        </div>
        <div className="form-row">
          <label>Source:
            <select name="source" value={form.source} onChange={handleChange} required>
              <option value="">Select...</option>
              {sourceOptions.map(opt => <option key={opt} value={opt}>{opt}</option>)}
            </select>
          </label>
          <label>Received By:
            <select name="received_by" value={form.received_by} onChange={handleChange} required>
              <option value="">Select...</option>
              {receivedByOptions.map(opt => <option key={opt} value={opt}>{opt}</option>)}
            </select>
          </label>
        </div>
        <div className="form-row">
          <label>Customer Response:
            <select name="customer_response" value={form.customer_response} onChange={handleChange} required>
              <option value="">Select...</option>
              {customerResponseOptions.map(opt => <option key={opt} value={opt}>{opt}</option>)}
            </select>
          </label>
          <label>Alasan No Response: <input name="alasan_no_response" value={form.alasan_no_response} onChange={handleChange} /></label>
        </div>
        <div className="form-row">
          <label>Remarks: <textarea name="remarks" value={form.remarks} onChange={handleChange} /></label>
        </div>
        <button type="submit">Submit</button>
      </form>
      {message && <p className="message">{message}</p>}
      <hr style={{margin: '2rem 0'}} />
      <Dashboard />
    </div>
  );
}

export default App;
