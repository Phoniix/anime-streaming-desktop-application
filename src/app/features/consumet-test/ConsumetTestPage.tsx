import { useState, useEffect } from 'react';
import './ConsumetTestPage.css';

const CONSUMET_BASE_URL = 'http://localhost:3001';

interface TestResult {
  name: string;
  status: 'pending' | 'running' | 'success' | 'error';
  duration?: number;
  message?: string;
  data?: any;
  error?: string;
}

interface LogEntry {
  timestamp: string;
  level: 'info' | 'success' | 'error' | 'warning';
  message: string;
}

export default function ConsumetTestPage() {
  const [results, setResults] = useState<TestResult[]>([]);
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [isRunning, setIsRunning] = useState(false);
  const [healthStatus, setHealthStatus] = useState<'unknown' | 'connected' | 'disconnected'>('unknown');

  const addLog = (level: LogEntry['level'], message: string) => {
    const timestamp = new Date().toLocaleTimeString();
    setLogs((prev) => [{ timestamp, level, message }, ...prev]);
    console.log(`[ConsumetTest ${timestamp}] ${level.toUpperCase()}: ${message}`);
  };

  const updateResult = (name: string, updates: Partial<TestResult>) => {
    setResults((prev) =>
      prev.map((r) => (r.name === name ? { ...r, ...updates } : r))
    );
  };

  const makeRequest = async (url: string, testName: string): Promise<any> => {
    const startTime = performance.now();
    updateResult(testName, { status: 'running' });
    addLog('info', `Starting test: ${testName}`);
    addLog('info', `Request URL: ${url}`);

    try {
      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      const duration = performance.now() - startTime;
      addLog('info', `Response status: ${response.status} ${response.statusText}`);
      addLog('info', `Request duration: ${duration.toFixed(2)}ms`);

      if (!response.ok) {
        const errorText = await response.text();
        addLog('error', `Request failed: ${errorText.substring(0, 200)}`);
        updateResult(testName, {
          status: 'error',
          duration,
          error: `HTTP ${response.status}: ${response.statusText}`,
        });
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const data = await response.json();
      addLog('success', `Test completed: ${testName}`);
      updateResult(testName, {
        status: 'success',
        duration,
        data,
        message: 'Success',
      });
      return data;
    } catch (error: any) {
      const duration = performance.now() - startTime;
      const errorMessage = error.message || 'Unknown error';
      addLog('error', `Test failed: ${testName} - ${errorMessage}`);
      updateResult(testName, {
        status: 'error',
        duration,
        error: errorMessage,
      });
      throw error;
    }
  };

  const checkHealth = async () => {
    try {
      addLog('info', 'Checking Consumet health status...');
      const response = await fetch(`${CONSUMET_BASE_URL}/`, {
        method: 'GET',
        signal: AbortSignal.timeout(5000),
      });

      if (response.ok) {
        setHealthStatus('connected');
        addLog('success', 'Consumet API is connected and healthy');
      } else {
        setHealthStatus('disconnected');
        addLog('warning', `Health check returned status: ${response.status}`);
      }
    } catch (error: any) {
      setHealthStatus('disconnected');
      addLog('error', `Health check failed: ${error.message}`);
    }
  };

  const runAllTests = async () => {
    setIsRunning(true);
    setResults([]);
    setLogs([]);
    addLog('info', '========================================');
    addLog('info', 'Starting Consumet API Test Suite');
    addLog('info', `Base URL: ${CONSUMET_BASE_URL}`);
    addLog('info', '========================================');

    // Initialize test results
    const initialTests: TestResult[] = [
      { name: 'Health Check (Root)', status: 'pending' },
      { name: 'Search Anime (Naruto)', status: 'pending' },
      { name: 'Get Anime Info (naruto)', status: 'pending' },
      { name: 'Get Episodes (naruto)', status: 'pending' },
      { name: 'Get Streaming Links', status: 'pending' },
    ];
    setResults(initialTests);

    try {
      // Test 1: Health Check (root endpoint)
      await makeRequest(`${CONSUMET_BASE_URL}/`, 'Health Check (Root)');
      await new Promise((resolve) => setTimeout(resolve, 500));

      // Test 2: Search Anime
      addLog('info', 'Testing search endpoint with query: Naruto');
      const searchData = await makeRequest(
        `${CONSUMET_BASE_URL}/anime/gogoanime/Naruto`,
        'Search Anime (Naruto)'
      );
      await new Promise((resolve) => setTimeout(resolve, 500));

      // Log search results details
      if (searchData?.results && Array.isArray(searchData.results)) {
        addLog('success', `Found ${searchData.results.length} search results`);
        if (searchData.results.length > 0) {
          const first = searchData.results[0];
          addLog('info', `First result: "${first.title}" (ID: ${first.id})`);
        }
      }
      await new Promise((resolve) => setTimeout(resolve, 500));

      // Test 3: Get Anime Info
      addLog('info', 'Testing info endpoint with ID: naruto');
      const infoData = await makeRequest(
        `${CONSUMET_BASE_URL}/anime/gogoanime/info/naruto`,
        'Get Anime Info (naruto)'
      );
      
      // Log anime info details
      if (infoData?.title) {
        addLog('success', `Anime Title: ${infoData.title}`);
        addLog('info', `Total Episodes: ${infoData.totalEpisodes || 'N/A'}`);
        addLog('info', `Status: ${infoData.status || 'N/A'}`);
        addLog('info', `Type: ${infoData.type || 'N/A'}`);
      }
      await new Promise((resolve) => setTimeout(resolve, 500));

      // Test 4: Get Episodes
      addLog('info', 'Testing episodes endpoint with ID: naruto');
      const episodesData = await makeRequest(
        `${CONSUMET_BASE_URL}/anime/gogoanime/episodes/naruto`,
        'Get Episodes (naruto)'
      );
      
      // Log episodes details
      if (Array.isArray(episodesData)) {
        addLog('success', `Found ${episodesData.length} episodes`);
        if (episodesData.length > 0) {
          const firstEp = episodesData[0];
          addLog('info', `First episode ID: ${firstEp.id || firstEp.episodeId || 'N/A'}`);
        }
      }
      await new Promise((resolve) => setTimeout(resolve, 500));

      // Test 5: Get Streaming Links (using first episode if available)
      let episodeId = 'naruto-episode-1';
      if (Array.isArray(episodesData) && episodesData.length > 0) {
        episodeId = episodesData[0].id || episodesData[0].episodeId || episodeId;
        addLog('info', `Using episode ID for streaming test: ${episodeId}`);
      } else {
        addLog('warning', 'Using default episode ID: naruto-episode-1');
      }

      addLog('info', `Testing streaming endpoint with episode: ${episodeId}`);
      const streamingData = await makeRequest(
        `${CONSUMET_BASE_URL}/anime/gogoanime/watch/${episodeId}`,
        'Get Streaming Links'
      );

      // Log streaming links details
      if (streamingData?.sources && Array.isArray(streamingData.sources)) {
        addLog('success', `Found ${streamingData.sources.length} video sources`);
        streamingData.sources.forEach((source: any, index: number) => {
          addLog('info', `  Source ${index + 1}: Quality=${source.quality || 'N/A'}, Type=${source.isM3U8 ? 'HLS (m3u8)' : 'MP4'}`);
        });
      }
      if (streamingData?.subtitles && Array.isArray(streamingData.subtitles)) {
        addLog('success', `Found ${streamingData.subtitles.length} subtitle tracks`);
      }

      addLog('info', '========================================');
      addLog('success', 'All tests completed!');
      addLog('info', '========================================');

      // Summary
      const successCount = results.filter((r) => r.status === 'success').length;
      const errorCount = results.filter((r) => r.status === 'error').length;
      addLog('info', `Summary: ${successCount} passed, ${errorCount} failed`);
    } catch (error: any) {
      addLog('error', `Test suite error: ${error.message}`);
    } finally {
      setIsRunning(false);
    }
  };

  useEffect(() => {
    checkHealth();
    // Check health every 5 seconds
    const interval = setInterval(checkHealth, 5000);
    return () => clearInterval(interval);
  }, []);

  const getStatusIcon = (status: TestResult['status']) => {
    switch (status) {
      case 'success':
        return '✅';
      case 'error':
        return '❌';
      case 'running':
        return '⏳';
      default:
        return '⏸️';
    }
  };

  const getHealthIcon = () => {
    switch (healthStatus) {
      case 'connected':
        return '🟢';
      case 'disconnected':
        return '🔴';
      default:
        return '🟡';
    }
  };

  return (
    <div className="consumet-test-page">
      <div className="consumet-test-header">
        <h1>Consumet API Test Suite</h1>
        <div className="health-status">
          <span className="health-icon">{getHealthIcon()}</span>
          <span className="health-text">
            Status: {healthStatus.charAt(0).toUpperCase() + healthStatus.slice(1)}
          </span>
        </div>
      </div>

      <div className="test-controls">
        <button
          onClick={runAllTests}
          disabled={isRunning}
          className="test-button"
        >
          {isRunning ? 'Running Tests...' : 'Run All Tests'}
        </button>
        <button
          onClick={checkHealth}
          disabled={isRunning}
          className="test-button secondary"
        >
          Check Health
        </button>
        <button
          onClick={() => {
            setLogs([]);
            setResults([]);
          }}
          className="test-button secondary"
        >
          Clear Logs
        </button>
      </div>

      <div className="test-results">
        <h2>Test Results</h2>
        <div className="results-list">
          {results.map((result, index) => (
            <div key={index} className={`result-item ${result.status}`}>
              <div className="result-header">
                <span className="result-icon">{getStatusIcon(result.status)}</span>
                <span className="result-name">{result.name}</span>
                {result.duration && (
                  <span className="result-duration">
                    {result.duration.toFixed(2)}ms
                  </span>
                )}
              </div>
              {result.error && (
                <div className="result-error">Error: {result.error}</div>
              )}
              {result.message && result.status === 'success' && (
                <div className="result-message">{result.message}</div>
              )}
              {result.data && (
                <details className="result-details">
                  <summary>View Response Data</summary>
                  <pre>{JSON.stringify(result.data, null, 2)}</pre>
                </details>
              )}
            </div>
          ))}
        </div>
      </div>

      <div className="test-logs">
        <h2>Verbose Logs</h2>
        <div className="logs-container">
          {logs.length === 0 ? (
            <div className="no-logs">No logs yet. Click "Run All Tests" to start.</div>
          ) : (
            logs.map((log, index) => (
              <div key={index} className={`log-entry log-${log.level}`}>
                <span className="log-timestamp">{log.timestamp}</span>
                <span className="log-level">{log.level.toUpperCase()}</span>
                <span className="log-message">{log.message}</span>
              </div>
            ))
          )}
        </div>
      </div>

      <div className="test-info">
        <h2>Test Information</h2>
        <div className="info-grid">
          <div className="info-item">
            <strong>Base URL:</strong> {CONSUMET_BASE_URL}
          </div>
          <div className="info-item">
            <strong>Test Anime:</strong> Naruto (ID: naruto)
          </div>
          <div className="info-item">
            <strong>Endpoints Tested:</strong>
            <ul>
              <li>GET / - Root endpoint (health check)</li>
              <li>GET /anime/gogoanime/{'{query}'} - Search anime</li>
              <li>GET /anime/gogoanime/info/{'{id}'} - Get anime info</li>
              <li>GET /anime/gogoanime/episodes/{'{id}'} - Get episodes list</li>
              <li>GET /anime/gogoanime/watch/{'{episodeId}'} - Get streaming links</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}

