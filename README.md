# RecipeExplorer 🍽️

A beautiful, responsive React application for discovering and exploring food recipes with infinite scrolling functionality.

## Features

✨ **Infinite Scroll** - Automatically load more recipes as you scroll  
🔍 **Real API Integration** - Powered by TheMealDB API with authentic meal data  
📱 **Responsive Design** - Works seamlessly on desktop, tablet, and mobile  
🎨 **Beautiful UI** - Modern gradient design with smooth animations  
📝 **Detailed Recipe Information** - View ingredients, instructions, cooking tips  
🎥 **Recipe Videos** - Links to YouTube recipe tutorials  
🔗 **External Resources** - Access original recipe sources  

## Technologies Used

- **React** - UI library
- **TheMealDB API** - Real meal database
- **CSS3** - Modern styling with gradients and animations
- **JavaScript ES6+** - Modern JavaScript

## Getting Started

### Prerequisites
- Node.js (v12 or higher)
- npm or yarn

### Installation

```bash
# Clone the repository
git clone https://github.com/yourusername/RecipeExplorer.git

# Navigate to the project
cd RecipeExplorer

# Install dependencies
npm install

# Start the development server
npm start
```

The app will open at `http://localhost:3000`

## How to Use

1. **Browse Recipes** - Scroll through the infinite list of recipes
2. **Click a Recipe** - Click any recipe card to view detailed information
3. **View Details** - See ingredients, measurements, and cooking instructions
4. **Watch Videos** - Click the video link to watch the recipe tutorial
5. **Visit Source** - Access the original recipe source

## Project Structure

```
src/
├── components/
│   ├── Food.js           # Main recipe component with infinite scroll
│   └── Food.css          # Component styling
├── App.js                # Main app component
├── App.css               # App styling
├── index.js              # Entry point
└── index.css             # Global styles
```

## API Reference

This project uses the free **TheMealDB API**:
- Search meals by first letter: `https://www.themealdb.com/api/json/v1/1/search.php?f={letter}`
- Get meal details: `https://www.themealdb.com/api/json/v1/1/lookup.php?i={id}`

No authentication required!

## Performance Optimizations

- **API Caching** - Meals are cached to reduce API calls
- **Lazy Loading** - Images load as needed
- **Pagination** - Load 20 items per scroll for smooth performance
- **Event Delegation** - Efficient scroll event handling

## Portfolio Showcase

Perfect for demonstrating:
- ✅ React Hooks (useState, useEffect)
- ✅ Infinite Scroll Implementation
- ✅ API Integration
- ✅ Responsive Design
- ✅ Modal Components
- ✅ State Management
- ✅ CSS Animations

## Future Enhancements

- [ ] Search functionality
- [ ] Filter by cuisine
- [ ] Favorites/Bookmarks
- [ ] Recipe ratings
- [ ] Share recipe functionality
- [ ] Dark mode toggle

## License

This project is open source and available under the MIT License.

## Author

Shubham Shinde

## Support

For issues or questions, please open an issue on GitHub.

---

Made with ❤️ for food lovers 🍽️
