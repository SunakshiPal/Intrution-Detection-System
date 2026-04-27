# SENTINEL IDS - Intrusion Detection System Dashboard

**Live Demo:** https://sentinel-ids.vercel.app/

A real-time network intrusion detection system dashboard built with React. Monitor network traffic, analyze threats, manage alerts, and visualize security data through an interactive interface.

## Features

- **Live Traffic Monitoring** - Real-time packet capture and analysis with protocol filtering
- **Alert Management** - Track, filter, and respond to detected security threats
- **Threat Intelligence** - MITRE ATT&CK framework integration with kill-chain analysis
- **Forensics & Logs** - Multi-source log aggregation and search
- **Rules Engine** - Custom Snort/Suricata-style detection rules
- **Geographic Visualization** - Threat origin mapping by country
- **System Health Monitoring** - CPU, memory, and disk usage tracking

## Tech Stack

- React 18
- Vite (build tool)
- Recharts (data visualization)
- Lucide React (icons)

## Quick Start

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

## Project Structure

```
project/
├── index.html           # HTML entry point
├── package.json        # Dependencies and scripts
├── vite.config.js      # Vite configuration
├── src/
│   ├── main.jsx        # React entry point
│   ├── index.css       # Global styles
│   └── IDS_Dashboard.jsx  # Main application
└── public/             # Static assets
```

## Usage

1. Open the application in your browser
2. View the Dashboard for an overview of system metrics
3. Navigate to Live Traffic to monitor packet activity
4. Use Alert Management to investigate and respond to threats
5. Access Forensics & Logs for detailed event analysis
6. Configure detection rules in the Rules Engine

## Deployment

This application is configured for easy deployment to Vercel:

```bash
npm run build
```

The production build is output to the `dist/` directory.

## Security Notice

This dashboard uses simulated network data for demonstration purposes. For production use, integrate with actual packet capture systems and threat detection backends.

## License

MIT License
