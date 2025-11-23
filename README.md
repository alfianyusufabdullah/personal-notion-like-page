# Project Management Tools

A modern web-based project management application with dual-view capabilities (Kanban board and Gantt chart), built with React, TypeScript, and PostgreSQL.

## 📋 Product Specifications

### Overview
Project Management Tools is a comprehensive task and workspace management system designed for individuals and teams who need flexible visualization of their projects. The application provides two complementary views of project data:

1. **Kanban Board** - Visual task management with drag-and-drop functionality
2. **Gantt Chart** - Timeline-based project planning with dependency tracking

### Key Features

#### 🏢 **Workspace Management**
- **Multi-workspace Support**: Create and manage multiple independent workspaces
- **Workspace Isolation**: Each workspace has its own tasks, statuses, and settings
- **Custom Workspace Icons**: Personalize workspaces with emoji icons
- **Workspace Organization**: Sortable workspaces with custom ordering

#### 📊 **Dual-View System**
- **Seamless Switching**: Toggle between Kanban and Gantt views instantly
- **Data Synchronization**: Changes reflect immediately across both views
- **Consistent State**: Maintains task status and relationships across views

#### 🎯 **Kanban Board Features**
- **Drag-and-Drop**: Intuitive task movement between status columns
- **Custom Statuses**: Create custom workflow stages per workspace
- **Color-Coded Statuses**: Visual distinction using Notion-inspired color palette
- **Task Cards**: Rich task information display on cards
- **Column Management**: Add, edit, and organize status columns
- **Real-time Updates**: Instant visual feedback on task movement

#### 📈 **Gantt Chart Features**
- **Timeline Visualization**: Project timeline with task durations
- **Dependency Management**: Visual dependency lines between related tasks
- **Task Dependencies**: Create task relationships and prerequisites
- **Date Management**: Set start and end dates with date picker
- **Task Ordering**: Hierarchical task organization
- **Timeline Scaling**: Optimized view for different project durations

#### ✅ **Task Management**
- **Comprehensive Task Details**: Name, dates, status, and dependencies
- **Task Creation**: Quick task creation with pre-selected status
- **Task Editing**: Inline editing of all task properties
- **Task Dependencies**: Build complex task relationships
- **Date Management**: Integrated date picker for accurate scheduling
- **Task Deletion**: Safe task removal with confirmation

#### 🎨 **User Interface**
- **Notion-Inspired Design**: Clean, minimalist interface aesthetic
- **Indonesian Localization**: Complete Bahasa Indonesia language support
- **Responsive Design**: Optimized for desktop and tablet use
- **Color System**: Consistent color palette inspired by Notion
- **Modal Interactions**: Modern modal dialogs for forms and confirmations

## 🛠️ Technical Architecture

### Technology Stack

#### Frontend
- **React 18.3.1** - Modern UI framework with hooks and concurrent features
- **TypeScript** - Type-safe development with static type checking
- **React Router v7** - File-based routing with data loading and actions
- **Tailwind CSS v4** - Utility-first CSS framework with Vite integration
- **Lucide React** - Consistent icon system
- **React Day Picker** - Date selection component
- **@hello-pangea/dnd** - Drag-and-drop functionality for Kanban board

#### Backend
- **PostgreSQL** - Robust relational database
- **Drizzle ORM** - Modern TypeScript-first ORM with query builder
- **Node.js** - JavaScript runtime for server-side operations

#### Development Tools
- **Vite** - Fast build tool and development server
- **ESLint** - Code quality and consistency checking
- **Docker** - Containerized PostgreSQL development environment
- **Drizzle Kit** - Database migration and management tools

### Data Model

The application uses a three-entity relational model:

```mermaid
erDiagram
    WORKSPACES ||--o{ STATUSES : contains
    WORKSPACES ||--o{ TASKS : contains
    STATUSES ||--o{ TASKS : categorizes

    WORKSPACES {
        uuid id PK
        varchar name
        varchar icon
        integer order
        timestamp created_at
    }

    STATUSES {
        uuid id PK
        varchar label
        jsonb color
        integer order
        uuid workspace_id FK
    }

    TASKS {
        uuid id PK
        varchar name
        timestamp start
        timestamp end
        uuid status_id FK
        uuid workspace_id FK
        integer order
        jsonb dependencies
        timestamp created_at
    }
```

### Project Structure

```
app/
├── components/
│   ├── ui/                    # Reusable UI components
│   │   ├── Button.jsx         # Styled button component
│   │   ├── Modal.jsx          # Modal dialog component
│   │   └── DatePicker.jsx     # Date selection component
│   └── workspace/             # Workspace-specific components
│       ├── Sidebar.jsx        # Workspace navigation sidebar
│       ├── WorkspaceHeader.jsx # View switcher and workspace info
│       ├── StatusManager.jsx  # Status column management
│       ├── kanban/            # Kanban board components
│       │   ├── KanbanBoard.jsx
│       │   ├── KanbanColumn.jsx
│       │   └── KanbanCard.jsx
│       └── gantt/             # Gantt chart components
│           ├── GanttChart.jsx
│           ├── GanttTimeline.jsx
│           ├── GanttTaskList.jsx
│           └── GanttDependencyLine.jsx
├── db/
│   ├── index.js               # Database connection and client
│   └── schema.js              # Database schema definitions
├── lib/
│   ├── utils.js               # Utility functions
│   └── constants.js           # Application constants and color palette
├── layouts/
│   └── DashboardLayout.jsx    # Main application layout
└── routes/
    ├── home.jsx               # Home page route
    └── workspace.jsx          # Workspace page route with data handling
```

## 🚀 Getting Started

### Prerequisites
- Node.js 18+
- PostgreSQL 14+ (or Docker for containerized setup)

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd my-project-management-tools
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up the database**

   **Option A: Using Docker (Recommended)**
   ```bash
   docker-compose up -d
   ```

   **Option B: Manual PostgreSQL Setup**
   - Create a PostgreSQL database
   - Configure environment variables

4. **Configure environment variables**
   ```bash
   cp .env.example .env
   # Edit .env with your database configuration
   ```

5. **Run database migrations**
   ```bash
   npm run db:migrate
   ```

6. **Start the development server**
   ```bash
   npm run dev
   ```

7. Open [http://localhost:5173](http://localhost:5173) in your browser

### Environment Variables

Create a `.env` file in the project root:

```env
# Database Configuration
DATABASE_URL=postgresql://username:password@localhost:5432/project_mgmt

# Optional: Override Docker defaults
DB_USER=postgres
DB_PASSWORD=postgres
DB_NAME=project_mgmt
```

## 📱 Usage

### Creating Your First Workspace

1. **Launch the Application**: Open the app in your browser
2. **Create Workspace**: Click "Buat Workspace Baru" on the welcome screen
3. **Enter Details**:
   - Workspace name (e.g., "Pekerjaan Kantor")
   - Choose an emoji icon (default: 📁)
4. **Start Managing**: Begin creating tasks and organizing your workflow

### Managing Tasks

#### In Kanban View:
- **Create Tasks**: Click any column's "Buat Tugas" button
- **Move Tasks**: Drag cards between status columns
- **Edit Tasks**: Click on task cards to edit details
- **Delete Tasks**: Use the delete option with confirmation

#### In Gantt View:
- **Create Tasks**: Click on empty timeline areas
- **Set Dependencies**: Select prerequisite tasks when creating/editing
- **Adjust Timeline**: Drag task bars to reschedule
- **View Dependencies**: See connecting lines between related tasks

### Managing Statuses

- **Customize Workflow**: Create custom status columns per workspace
- **Color Coding**: Choose from 9 predefined color schemes
- **Status Organization**: Arrange columns in logical workflow order
- **Status Management**: Add, edit, or remove status columns

## 🎯 Development

### Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint code quality checks

### Database Management

- `npm run db:generate` - Generate migration files
- `npm run db:migrate` - Run database migrations
- `npm run db:studio` - Open Drizzle Studio for database inspection

### Project Guidelines

- **Type Safety**: All new code should use TypeScript
- **Component Structure**: Follow the existing component organization
- **Styling**: Use Tailwind CSS utilities and maintain the Notion-inspired aesthetic
- **Localization**: Keep Indonesian language consistency
- **Code Quality**: Maintain ESLint compliance and follow React best practices

## 🔮 Future Features

### Planned Enhancements

#### 📊 **Advanced Analytics**
- Project progress tracking
- Task completion analytics
- Team performance metrics
- Time tracking integration

#### 👥 **Collaboration Features**
- Multi-user support
- Real-time collaboration
- User permissions and roles
- Comments and discussions

#### 🔗 **Integrations**
- Calendar sync (Google Calendar, Outlook)
- External project management tools
- Time tracking services
- Notification systems

#### 📱 **Mobile Support**
- Responsive mobile interface
- Progressive Web App (PWA)
- Offline functionality
- Push notifications

#### 🎨 **UI/UX Improvements**
- Dark mode support
- Custom themes
- Keyboard shortcuts
- Advanced filtering and search

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request. For major changes, please open an issue first to discuss what you would like to change.
