# Retail Space Planning - NVIDIA Omniverse

A modern, interactive web application for retail space planning powered by NVIDIA Omniverse platform. This application provides real-time 3D visualization, AI-powered layout optimization, and collaborative workspace for retail design professionals.

## Features

### Core Capabilities

- **Real-Time 3D Visualization**: Photorealistic rendering with NVIDIA RTX ray tracing technology
- **AI-Powered Layout Optimization**: Intelligent product placement and traffic flow analysis
- **Multi-User Collaboration**: Real-time collaborative design in shared virtual environment
- **Asset Library Integration**: Access to thousands of retail fixtures and products from Omniverse Nucleus
- **GPU-Accelerated Performance**: Lightning-fast rendering powered by NVIDIA CUDA
- **Customizable Templates**: Industry-standard templates and custom layout creation

### Professional Tools

1. **Measurement Tools**
   - Linear measurements
   - Area calculation
   - Volume analysis

2. **Material Editor**
   - PBR (Physically Based Rendering) materials
   - Texture mapping
   - Extensive material library

3. **Lighting Studio**
   - IES light profiles
   - Natural lighting simulation
   - Light analysis and optimization

4. **Traffic Simulator**
   - Customer flow patterns
   - Bottleneck detection
   - AI-powered optimization suggestions

## Technology Stack

- **Frontend**: HTML5, CSS3, JavaScript (ES6+)
- **Styling**: Modern CSS with CSS Grid, Flexbox, and custom properties
- **Fonts**: Inter (Google Fonts)
- **Platform**: NVIDIA Omniverse
- **Rendering**: RTX Real-Time Ray Tracing
- **3D Format**: USD (Universal Scene Description)

## Project Structure

```
BIM-App/
├── index.html          # Main HTML structure
├── styles.css          # Modern CSS styling and animations
├── script.js           # Interactive JavaScript functionality
└── README.md           # Project documentation
```

## Getting Started

### Prerequisites

- Modern web browser (Chrome, Firefox, Safari, or Edge)
- NVIDIA Omniverse (optional, for full 3D integration)
- NVIDIA RTX GPU (recommended for optimal performance)

### Installation

1. Clone the repository:
   ```bash
   git clone https://github.com/Nandivada375/BIM-App.git
   cd BIM-App
   ```

2. Open the application:
   ```bash
   # Simply open index.html in your web browser
   open index.html
   ```

   Or use a local development server:
   ```bash
   # Using Python
   python -m http.server 8000

   # Using Node.js
   npx http-server
   ```

3. Navigate to `http://localhost:8000` in your browser

### NVIDIA Omniverse Integration

For full 3D functionality, install NVIDIA Omniverse:

1. Download NVIDIA Omniverse from [nvidia.com/omniverse](https://www.nvidia.com/en-us/omniverse/)
2. Install Omniverse Launcher
3. Install required Omniverse applications:
   - Omniverse Create
   - Omniverse Nucleus (for asset management)
4. Launch the Retail Space Planning extension

## Usage

### Navigation

The application features a clean, intuitive interface with the following sections:

- **Hero Section**: Overview and key statistics
- **Features**: Detailed capabilities powered by Omniverse
- **Workspace**: Interactive 3D viewport with tools and properties
- **Tools**: Professional planning tools and utilities

### Keyboard Shortcuts

- `Ctrl/Cmd + S`: Save project to Omniverse Nucleus
- `Ctrl/Cmd + Z`: Undo last action
- `Ctrl/Cmd + Shift + Z`: Redo last action
- `Delete/Backspace`: Delete selected object

### Workspace Controls

**Viewport Tools:**
- **Select**: Pick and select objects in the scene
- **Move**: Translate objects in 3D space
- **Rotate**: Rotate objects around axes
- **Scale**: Resize objects uniformly or non-uniformly
- **Grid**: Toggle grid display for alignment
- **Snap**: Enable snapping to grid points
- **Camera**: Adjust viewport camera settings

**Property Panel:**
- Transform: X, Y, Z position controls
- Rotation: X, Y, Z rotation angles
- Scale: X, Y, Z scale factors

### Project Management

1. **Create New Project**: Click "Get Started" or "Start Free Trial"
2. **Load Existing Project**: Select from the Project Library sidebar
3. **Browse Assets**: Choose from asset categories to add to your scene
4. **Collaborate**: Share your project for real-time collaboration

## Design System

### Color Palette

- **Primary**: #76B900 (NVIDIA Green)
- **Secondary**: #00D4AA (Teal)
- **Accent**: #7F00FF (Purple)
- **Dark Background**: #0A0E27
- **Dark Card**: #131728
- **Text**: #FFFFFF (White)
- **Gray**: #8B92A7

### Typography

- **Font Family**: Inter
- **Weights**: 300 (Light), 400 (Regular), 500 (Medium), 600 (Semi-Bold), 700 (Bold)

### Components

All components follow modern design principles:
- Clean, minimalist interface
- Smooth animations and transitions
- Responsive design for all screen sizes
- Dark theme optimized for extended use
- High contrast for accessibility

## Browser Compatibility

- Chrome 90+ ✓
- Firefox 88+ ✓
- Safari 14+ ✓
- Edge 90+ ✓

## Performance

The application is optimized for high performance:
- 60 FPS target frame rate
- GPU-accelerated rendering
- Efficient DOM manipulation
- Lazy loading for assets
- Optimized CSS animations

## Responsive Design

The application is fully responsive and adapts to:
- Desktop (1920px and above)
- Laptop (1366px - 1919px)
- Tablet (768px - 1365px)
- Mobile (320px - 767px)

## Future Enhancements

- [ ] WebGL/WebGPU viewport integration
- [ ] Real-time USD streaming
- [ ] VR/AR support for immersive design
- [ ] Advanced analytics dashboard
- [ ] Cloud rendering integration
- [ ] Mobile app companion
- [ ] Integration with retail management systems
- [ ] Automated compliance checking
- [ ] AI-powered design suggestions
- [ ] Export to CAD formats

## Contributing

Contributions are welcome! Please follow these steps:

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/YourFeature`
3. Commit your changes: `git commit -m 'Add YourFeature'`
4. Push to the branch: `git push origin feature/YourFeature`
5. Submit a pull request

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Acknowledgments

- NVIDIA Omniverse team for the powerful platform
- Inter font by Rasmus Andersson
- The open-source community for inspiration

## Support

For support and questions:
- Create an issue on GitHub
- Contact: support@retailspaceplanning.com
- Documentation: [docs.retailspaceplanning.com](https://docs.retailspaceplanning.com)

## About NVIDIA Omniverse

NVIDIA Omniverse is a powerful platform for 3D design collaboration and simulation. It provides:
- Real-time ray tracing with RTX technology
- USD-based interoperability
- Multi-user collaboration
- Physics simulation
- AI-powered tools

Learn more at [nvidia.com/omniverse](https://www.nvidia.com/en-us/omniverse/)

---

**Powered by NVIDIA Omniverse** | Built with ❤️ for retail professionals
