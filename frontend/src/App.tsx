import React, { useState, useEffect } from "react";
import {
  Network,
  Zap,
  Trash2,
  Car,
  Users,
  TrendingUp,
  AlertCircle,
  CheckCircle,
  Activity,
  Building2,
  Ambulance,
  Phone,
  MapPin,
  Droplet,
  Shield,
} from "lucide-react";
import "./index.css";

const App = () => {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [selectedView, setSelectedView] = useState("dashboard");
  const [selectedDepartment, setSelectedDepartment] = useState(null);
  const [hoveredNode, setHoveredNode] = useState(null);
  const [recentActivities, setRecentActivities] = useState([
    {
      id: 1,
      time: "10:23 AM",
      service: "Traffic Control",
      activity: "Signal timing optimized at Central Square",
      status: "completed",
    },
    {
      id: 2,
      time: "09:45 AM",
      service: "Waste Management",
      activity: "Collection route updated for District 3",
      status: "completed",
    },
    {
      id: 3,
      time: "09:12 AM",
      service: "Energy Distribution",
      activity: "Load balanced across northern substations",
      status: "completed",
    },
    {
      id: 4,
      time: "08:30 AM",
      service: "Citizen Portal",
      activity: "New request: Traffic signal malfunction",
      status: "pending",
    },
    {
      id: 5,
      time: "08:15 AM",
      service: "Public Services",
      activity: "Street lighting maintenance scheduled",
      status: "completed",
    },
    {
      id: 6,
      time: "07:52 AM",
      service: "Energy Distribution",
      activity: "Renewable energy production increased",
      status: "completed",
    },
  ]);
  const [systemAlerts, setSystemAlerts] = useState([
    {
      id: 1,
      type: "traffic",
      severity: "warning",
      message: "5 intersections experiencing heavy congestion",
      action: "View Details",
    },
    {
      id: 2,
      type: "waste",
      severity: "critical",
      message: "12 smart bins need immediate collection",
      action: "Schedule Collection",
    },
    {
      id: 3,
      type: "energy",
      severity: "warning",
      message: "Grid load exceeding 85% in South Zone 1",
      action: "Balance Load",
    },
  ]);

  const initialZones = [
    {
      id: "north-1",
      name: "North Zone 1",
      district: "North District",
      type: "zone",
      trafficLoad: 2558,
      wasteLevel: 33,
      energyUsage: 15889,
      activeAlerts: 5,
      services: {
        traffic: { consumption: 45, capacity: 5500, status: "operational" },
        waste: { consumption: 78, capacity: 2000, status: "warning" },
        energy: {
          consumption: 58,
          renewable: 24,
          gridHealth: 96,
          status: "warning",
        },
      },
    },
    {
      id: "north-2",
      name: "North Zone 2",
      district: "North District",
      type: "zone",
      trafficLoad: 1890,
      wasteLevel: 45,
      energyUsage: 12340,
      activeAlerts: 2,
      services: {
        traffic: { consumption: 32, capacity: 4800, status: "operational" },
        waste: { consumption: 92, capacity: 1800, status: "critical" },
        energy: {
          consumption: 62,
          renewable: 18,
          gridHealth: 94,
          status: "operational",
        },
      },
    },
    {
      id: "south-1",
      name: "South Zone 1",
      district: "South District",
      type: "zone",
      trafficLoad: 3120,
      wasteLevel: 28,
      energyUsage: 18200,
      activeAlerts: 3,
      services: {
        traffic: { consumption: 52, capacity: 6200, status: "warning" },
        waste: { consumption: 65, capacity: 2200, status: "operational" },
        energy: {
          consumption: 72,
          renewable: 32,
          gridHealth: 89,
          status: "warning",
        },
      },
    },
    {
      id: "east-1",
      name: "East Zone 1",
      district: "East District",
      type: "zone",
      trafficLoad: 2240,
      wasteLevel: 38,
      energyUsage: 14560,
      activeAlerts: 4,
      services: {
        traffic: { consumption: 38, capacity: 5000, status: "operational" },
        waste: { consumption: 85, capacity: 1900, status: "warning" },
        energy: {
          consumption: 68,
          renewable: 28,
          gridHealth: 92,
          status: "operational",
        },
      },
    },
  ];

  const [managedZones, setManagedZones] = useState(initialZones);
  const [showAddZoneModal, setShowAddZoneModal] = useState(false);
  const [newZone, setNewZone] = useState({
    name: "",
    district: "",
    trafficLoad: 0,
    wasteLevel: 0,
    energyUsage: 0,
    activeAlerts: 0,
  });

  const cityStats = {
    population: 1250000,
    area: 485,
    hospitals: 23,
    schools: 156,
    parks: 89,
    complaints: 47,
    resolvedComplaints: 312,
    emergencyResponse: "4.2 min",
    waterQuality: 98,
    airQuality: 72,
  };

  // N-ary Tree Implementation for City Hierarchy
  class TreeNode {
    constructor(id, name, type, status, metrics = null, data = null) {
      this.id = id;
      this.name = name;
      this.type = type;
      this.status = status;
      this.metrics = metrics;
      this.data = data;
      this.children = [];
      this.parent = null;
    }

    addChild(node) {
      node.parent = this;
      this.children.push(node);
    }

    // Traverse tree depth-first
    traverse(callback) {
      callback(this);
      this.children.forEach((child) => child.traverse(callback));
    }

    // Find node by ID
    findNode(id) {
      if (this.id === id) return this;
      for (let child of this.children) {
        const found = child.findNode(id);
        if (found) return found;
      }
      return null;
    }

    // Get all nodes at a specific level
    getNodesAtLevel(level, currentLevel = 0) {
      if (currentLevel === level) return [this];
      const nodes = [];
      this.children.forEach((child) => {
        nodes.push(...child.getNodesAtLevel(level, currentLevel + 1));
      });
      return nodes;
    }

    // Get path from root to this node
    getPath() {
      const path = [];
      let current = this;
      while (current) {
        path.unshift(current);
        current = current.parent;
      }
      return path;
    }
  }

  // Weighted Directed Graph Implementation for Service Dependencies
  class WeightedDirectedGraph {
    constructor() {
      this.adjacencyList = new Map();
      this.edges = [];
    }

    addVertex(vertex) {
      if (!this.adjacencyList.has(vertex)) {
        this.adjacencyList.set(vertex, []);
      }
    }

    addEdge(from, to, weight, type = "dependency") {
      this.addVertex(from);
      this.addVertex(to);
      this.adjacencyList.get(from).push({ node: to, weight, type });
      this.edges.push({ from, to, weight, type });
    }

    // Find shortest path using Dijkstra's algorithm
    findShortestPath(start, end) {
      const distances = new Map();
      const previous = new Map();
      const unvisited = new Set();

      this.adjacencyList.forEach((_, vertex) => {
        distances.set(vertex, Infinity);
        previous.set(vertex, null);
        unvisited.add(vertex);
      });
      distances.set(start, 0);

      while (unvisited.size > 0) {
        let current = null;
        let minDist = Infinity;
        unvisited.forEach((vertex) => {
          if (distances.get(vertex) < minDist) {
            minDist = distances.get(vertex);
            current = vertex;
          }
        });

        if (current === null || current === end) break;
        unvisited.delete(current);

        const neighbors = this.adjacencyList.get(current) || [];
        neighbors.forEach(({ node, weight }) => {
          const alt = distances.get(current) + weight;
          if (alt < distances.get(node)) {
            distances.set(node, alt);
            previous.set(node, current);
          }
        });
      }

      const path = [];
      let current = end;
      while (current !== null) {
        path.unshift(current);
        current = previous.get(current);
      }

      return { path, distance: distances.get(end) };
    }

    // Get all dependencies of a node
    getDependencies(vertex) {
      return this.adjacencyList.get(vertex) || [];
    }

    // Get all nodes that depend on this vertex
    getDependents(vertex) {
      const dependents = [];
      this.adjacencyList.forEach((edges, from) => {
        edges.forEach((edge) => {
          if (edge.node === vertex) {
            dependents.push({
              node: from,
              weight: edge.weight,
              type: edge.type,
            });
          }
        });
      });
      return dependents;
    }

    // Calculate impact score (how many services are affected if this fails)
    calculateImpactScore(vertex) {
      const visited = new Set();
      const queue = [vertex];
      visited.add(vertex);

      while (queue.length > 0) {
        const current = queue.shift();
        const dependents = this.getDependents(current);
        dependents.forEach(({ node }) => {
          if (!visited.has(node)) {
            visited.add(node);
            queue.push(node);
          }
        });
      }

      return visited.size - 1; // Subtract the vertex itself
    }
  }

  // Initialize N-ary Tree for City Hierarchy
  const buildCityTree = () => {
    const root = new TreeNode(
      "city",
      "Smart City Central",
      "root",
      "operational"
    );

    const traffic = new TreeNode(
      "traffic",
      "Traffic Management",
      "department",
      "operational",
      { efficiency: 87, alerts: 3, budget: "2.4M", staff: 145 }
    );
    const trafficLights = new TreeNode(
      "traffic-lights",
      "Traffic Lights",
      "service",
      "operational",
      null,
      { units: 1250, uptime: "99.2%", connected: ["energy"] }
    );
    const parking = new TreeNode(
      "parking",
      "Parking Systems",
      "service",
      "warning",
      null,
      { units: 45, uptime: "94.1%", connected: ["energy"] }
    );
    const monitoring = new TreeNode(
      "monitoring",
      "Traffic Monitoring",
      "service",
      "operational",
      null,
      { units: 320, uptime: "98.7%", connected: [] }
    );

    traffic.addChild(trafficLights);
    traffic.addChild(parking);
    traffic.addChild(monitoring);
    root.addChild(traffic);

    const waste = new TreeNode(
      "waste",
      "Waste Management",
      "department",
      "operational",
      { efficiency: 92, alerts: 1, budget: "1.8M", staff: 230 }
    );
    const collection = new TreeNode(
      "collection",
      "Collection Routes",
      "service",
      "operational",
      null,
      { units: 85, uptime: "97.5%", connected: ["traffic", "energy"] }
    );
    const recycling = new TreeNode(
      "recycling",
      "Recycling Centers",
      "service",
      "operational",
      null,
      { units: 12, uptime: "99.1%", connected: ["energy"] }
    );
    const disposal = new TreeNode(
      "disposal",
      "Waste Disposal",
      "service",
      "operational",
      null,
      { units: 4, uptime: "98.3%", connected: ["energy"] }
    );

    waste.addChild(collection);
    waste.addChild(recycling);
    waste.addChild(disposal);
    root.addChild(waste);

    const energy = new TreeNode(
      "energy",
      "Energy Distribution",
      "department",
      "warning",
      { efficiency: 78, alerts: 5, budget: "5.2M", staff: 180 }
    );
    const grid = new TreeNode(
      "grid",
      "Power Grid",
      "service",
      "operational",
      null,
      { units: 45, uptime: "99.8%", connected: [] }
    );
    const renewable = new TreeNode(
      "renewable",
      "Renewable Sources",
      "service",
      "warning",
      null,
      { units: 18, uptime: "89.2%", connected: [] }
    );
    const storage = new TreeNode(
      "storage",
      "Energy Storage",
      "service",
      "operational",
      null,
      { units: 8, uptime: "96.4%", connected: [] }
    );

    energy.addChild(grid);
    energy.addChild(renewable);
    energy.addChild(storage);
    root.addChild(energy);

    const publicServices = new TreeNode(
      "public",
      "Public Services",
      "department",
      "operational",
      { efficiency: 85, alerts: 2, budget: "3.6M", staff: 310 }
    );
    const transport = new TreeNode(
      "transport",
      "Public Transport",
      "service",
      "operational",
      null,
      { units: 450, uptime: "96.8%", connected: ["traffic", "energy"] }
    );
    const lighting = new TreeNode(
      "lighting",
      "Street Lighting",
      "service",
      "operational",
      null,
      { units: 8500, uptime: "98.2%", connected: ["energy"] }
    );
    const water = new TreeNode(
      "water",
      "Water Supply",
      "service",
      "operational",
      null,
      { units: 32, uptime: "99.5%", connected: ["energy"] }
    );

    publicServices.addChild(transport);
    publicServices.addChild(lighting);
    publicServices.addChild(water);
    root.addChild(publicServices);

    return root;
  };

  // Initialize Weighted Directed Graph for Dependencies
  const buildDependencyGraph = () => {
    const graph = new WeightedDirectedGraph();

    // Add all services as vertices
    [
      "traffic-lights",
      "parking",
      "monitoring",
      "collection",
      "recycling",
      "disposal",
      "grid",
      "renewable",
      "storage",
      "transport",
      "lighting",
      "water",
      "energy",
      "traffic",
    ].forEach((service) => graph.addVertex(service));

    // Add weighted edges (weight represents dependency strength/priority)
    // Format: from -> to with weight
    graph.addEdge("traffic-lights", "energy", 9, "critical");
    graph.addEdge("parking", "energy", 7, "high");
    graph.addEdge("collection", "traffic", 6, "medium");
    graph.addEdge("collection", "energy", 8, "high");
    graph.addEdge("recycling", "energy", 7, "high");
    graph.addEdge("disposal", "energy", 8, "high");
    graph.addEdge("transport", "traffic", 9, "critical");
    graph.addEdge("transport", "energy", 9, "critical");
    graph.addEdge("lighting", "energy", 8, "high");
    graph.addEdge("water", "energy", 10, "critical");

    return graph;
  };

  const cityTree = buildCityTree();
  const dependencyGraph = buildDependencyGraph();

  const cityHierarchy = {
    id: "city",
    name: "Smart City Central",
    type: "root",
    status: "operational",
    children: [
      {
        id: "traffic",
        name: "Traffic Management",
        type: "department",
        status: "operational",
        metrics: { efficiency: 87, alerts: 3, budget: "2.4M", staff: 145 },
        children: [
          {
            id: "traffic-lights",
            name: "Traffic Lights",
            type: "service",
            status: "operational",
            connected: ["energy"],
            units: 1250,
            uptime: "99.2%",
          },
          {
            id: "parking",
            name: "Parking Systems",
            type: "service",
            status: "warning",
            connected: ["energy"],
            units: 45,
            uptime: "94.1%",
          },
          {
            id: "monitoring",
            name: "Traffic Monitoring",
            type: "service",
            status: "operational",
            connected: [],
            units: 320,
            uptime: "98.7%",
          },
        ],
      },
      {
        id: "waste",
        name: "Waste Management",
        type: "department",
        status: "operational",
        metrics: { efficiency: 92, alerts: 1, budget: "1.8M", staff: 230 },
        children: [
          {
            id: "collection",
            name: "Collection Routes",
            type: "service",
            status: "operational",
            connected: ["traffic", "energy"],
            units: 85,
            uptime: "97.5%",
          },
          {
            id: "recycling",
            name: "Recycling Centers",
            type: "service",
            status: "operational",
            connected: ["energy"],
            units: 12,
            uptime: "99.1%",
          },
          {
            id: "disposal",
            name: "Waste Disposal",
            type: "service",
            status: "operational",
            connected: ["energy"],
            units: 4,
            uptime: "98.3%",
          },
        ],
      },
      {
        id: "energy",
        name: "Energy Distribution",
        type: "department",
        status: "warning",
        metrics: { efficiency: 78, alerts: 5, budget: "5.2M", staff: 180 },
        children: [
          {
            id: "grid",
            name: "Power Grid",
            type: "service",
            status: "operational",
            connected: [],
            units: 45,
            uptime: "99.8%",
          },
          {
            id: "renewable",
            name: "Renewable Sources",
            type: "service",
            status: "warning",
            connected: [],
            units: 18,
            uptime: "89.2%",
          },
          {
            id: "storage",
            name: "Energy Storage",
            type: "service",
            status: "operational",
            connected: [],
            units: 8,
            uptime: "96.4%",
          },
        ],
      },
      {
        id: "public",
        name: "Public Services",
        type: "department",
        status: "operational",
        metrics: { efficiency: 85, alerts: 2, budget: "3.6M", staff: 310 },
        children: [
          {
            id: "transport",
            name: "Public Transport",
            type: "service",
            status: "operational",
            connected: ["traffic", "energy"],
            units: 450,
            uptime: "96.8%",
          },
          {
            id: "lighting",
            name: "Street Lighting",
            type: "service",
            status: "operational",
            connected: ["energy"],
            units: 8500,
            uptime: "98.2%",
          },
          {
            id: "water",
            name: "Water Supply",
            type: "service",
            status: "operational",
            connected: ["energy"],
            units: 32,
            uptime: "99.5%",
          },
        ],
      },
    ],
  };

  const getIcon = (type) => {
    const icons = {
      traffic: Car,
      waste: Trash2,
      energy: Zap,
      public: Users,
    };
    return icons[type] || Network;
  };

  const getStatusColor = (status) => {
    return status === "operational"
      ? "text-green-500"
      : status === "warning"
      ? "text-yellow-500"
      : "text-red-500";
  };

  const getStatusBg = (status) => {
    return status === "operational"
      ? "bg-green-100"
      : status === "warning"
      ? "bg-yellow-100"
      : "bg-red-100";
  };

  const handleLogin = (e) => {
    e.preventDefault();
    setLoginError("");

    // Simple validation (demo purposes)
    const email = loginEmail.trim();
    const password = loginPassword.trim();

    if (email === "admin@smartcity.com" && password === "admin123") {
      setIsLoggedIn(true);
      setLoginEmail("");
      setLoginPassword("");
    } else if (email && password) {
      setLoginError(
        "Invalid email or password. Please use the demo credentials below."
      );
    } else {
      setLoginError("Please enter email and password");
    }
  };

  const LoginPage = () => {
    return (
      <div className="min-h-screen bg-gray-200 flex items-center justify-center p-6">
        <div className="bg-white rounded-2xl shadow-2xl overflow-hidden max-w-4xl w-full grid grid-cols-1 md:grid-cols-2">
          {/* Left Side - Branding */}
          <div className="bg-gradient-to-br from-blue-600 to-indigo-700 p-12 text-white flex flex-col justify-center">
            <Network className="w-16 h-16 mb-6" />
            <h1 className="text-4xl font-bold mb-4">Smart City Management</h1>
            <p className="text-blue-100 text-lg mb-8">
              Comprehensive city operations & interconnections platform
            </p>
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <CheckCircle className="w-6 h-6" />
                <span>Real-time monitoring</span>
              </div>
              <div className="flex items-center gap-3">
                <CheckCircle className="w-6 h-6" />
                <span>Intelligent resource management</span>
              </div>
              <div className="flex items-center gap-3">
                <CheckCircle className="w-6 h-6" />
                <span>Automated alert systems</span>
              </div>
            </div>
          </div>

          {/* Right Side - Login Form */}
          <div className="p-12 flex flex-col justify-center">
            <div className="mb-8">
              <h2 className="text-3xl font-bold text-gray-800 mb-2">
                Welcome Back
              </h2>
              <p className="text-gray-600">Please sign in to your account</p>
            </div>

            <form onSubmit={handleLogin} className="space-y-6">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Email Address
                </label>
                <input
                  type="text"
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-blue-500 focus:outline-none transition-colors"
                  placeholder="admin@smartcity.com"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Password
                </label>
                <input
                  type="password"
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-blue-500 focus:outline-none transition-colors"
                  placeholder="Enter your password"
                />
              </div>

              {loginError && (
                <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded">
                  <div className="flex items-center gap-2">
                    <AlertCircle className="w-5 h-5 text-red-600" />
                    <p className="text-red-700 text-sm font-semibold">
                      {loginError}
                    </p>
                  </div>
                </div>
              )}

              <button
                type="submit"
                className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 text-white py-3 rounded-lg font-semibold hover:from-blue-700 hover:to-indigo-700 transition-all shadow-lg hover:shadow-xl"
              >
                Sign In
              </button>

              <div className="text-center">
                <button
                  type="button"
                  onClick={() => setIsLoggedIn(true)}
                  className="text-blue-600 hover:text-blue-700 font-semibold text-sm underline"
                >
                  Skip Login (Demo)
                </button>
              </div>
            </form>

            <div className="mt-6 p-4 bg-blue-50 rounded-lg">
              <p className="text-sm text-gray-600 mb-1">Demo Credentials:</p>
              <p className="text-sm font-mono text-blue-700">
                Email: admin@smartcity.com
              </p>
              <p className="text-sm font-mono text-blue-700">
                Password: admin123
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  };

  if (!isLoggedIn) {
    return <LoginPage />;
  }

  const Dashboard = () => {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-gradient-to-br from-blue-500 to-blue-600 text-white rounded-xl p-6 shadow-lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-blue-100 text-sm">Population</p>
                <p className="text-3xl font-bold mt-1">
                  {(cityStats.population / 1000000).toFixed(2)}M
                </p>
              </div>
              <Users className="w-12 h-12 opacity-30" />
            </div>
          </div>

          <div className="bg-gradient-to-br from-green-500 to-green-600 text-white rounded-xl p-6 shadow-lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-green-100 text-sm">Hospitals</p>
                <p className="text-3xl font-bold mt-1">{cityStats.hospitals}</p>
              </div>
              <Ambulance className="w-12 h-12 opacity-30" />
            </div>
          </div>

          <div className="bg-gradient-to-br from-purple-500 to-purple-600 text-white rounded-xl p-6 shadow-lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-purple-100 text-sm">Schools</p>
                <p className="text-3xl font-bold mt-1">{cityStats.schools}</p>
              </div>
              <Building2 className="w-12 h-12 opacity-30" />
            </div>
          </div>

          <div className="bg-gradient-to-br from-orange-500 to-orange-600 text-white rounded-xl p-6 shadow-lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-orange-100 text-sm">Active Complaints</p>
                <p className="text-3xl font-bold mt-1">
                  {cityStats.complaints}
                </p>
              </div>
              <Phone className="w-12 h-12 opacity-30" />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white rounded-xl p-5 shadow border-2 border-gray-200">
            <div className="flex items-center gap-3 mb-3">
              <div className="bg-blue-100 p-2 rounded-lg">
                <MapPin className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">City Area</p>
                <p className="text-xl font-bold text-gray-800">
                  {cityStats.area} km²
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl p-5 shadow border-2 border-gray-200">
            <div className="flex items-center gap-3 mb-3">
              <div className="bg-green-100 p-2 rounded-lg">
                <CheckCircle className="w-5 h-5 text-green-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Resolved This Month</p>
                <p className="text-xl font-bold text-gray-800">
                  {cityStats.resolvedComplaints}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl p-5 shadow border-2 border-gray-200">
            <div className="flex items-center gap-3 mb-3">
              <div className="bg-red-100 p-2 rounded-lg">
                <Shield className="w-5 h-5 text-red-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Emergency Response</p>
                <p className="text-xl font-bold text-gray-800">
                  {cityStats.emergencyResponse}
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow border-2 border-gray-200 p-6">
          <h3 className="text-xl font-bold text-gray-800 mb-4">
            Department Overview
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {cityHierarchy.children.map((dept) => {
              const Icon = getIcon(dept.id);
              return (
                <div
                  key={dept.id}
                  className="border-2 border-gray-200 rounded-lg p-4 hover:border-blue-500 transition-all cursor-pointer"
                  onClick={() => {
                    setSelectedDepartment(dept);
                    setSelectedView("hierarchy");
                  }}
                >
                  <div className="flex items-center gap-3 mb-3">
                    <div
                      className={`p-2 rounded-lg ${getStatusBg(dept.status)}`}
                    >
                      <Icon
                        className={`w-6 h-6 ${getStatusColor(dept.status)}`}
                      />
                    </div>
                    <div className="flex-1">
                      <p className="font-bold text-gray-800 text-sm">
                        {dept.name}
                      </p>
                    </div>
                  </div>
                  <div className="space-y-2 text-xs">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Efficiency</span>
                      <span className="font-bold text-blue-600">
                        {dept.metrics.efficiency}%
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Staff</span>
                      <span className="font-bold">{dept.metrics.staff}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Budget</span>
                      <span className="font-bold">${dept.metrics.budget}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Alerts</span>
                      <span
                        className={`font-bold ${
                          dept.metrics.alerts > 3
                            ? "text-red-600"
                            : "text-yellow-600"
                        }`}
                      >
                        {dept.metrics.alerts}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-white rounded-xl shadow border-2 border-gray-200 p-6">
            <div className="flex items-center gap-3 mb-4">
              <Droplet className="w-6 h-6 text-blue-600" />
              <h3 className="text-lg font-bold text-gray-800">
                Water Quality Index
              </h3>
            </div>
            <div className="flex items-end gap-3">
              <span className="text-4xl font-bold text-blue-600">
                {cityStats.waterQuality}%
              </span>
              <span className="text-sm text-green-600 font-semibold mb-1">
                Excellent
              </span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-3 mt-3">
              <div
                className="bg-blue-600 h-3 rounded-full"
                style={{ width: `${cityStats.waterQuality}%` }}
              ></div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow border-2 border-gray-200 p-6">
            <div className="flex items-center gap-3 mb-4">
              <Activity className="w-6 h-6 text-green-600" />
              <h3 className="text-lg font-bold text-gray-800">
                Air Quality Index
              </h3>
            </div>
            <div className="flex items-end gap-3">
              <span className="text-4xl font-bold text-green-600">
                {cityStats.airQuality}%
              </span>
              <span className="text-sm text-yellow-600 font-semibold mb-1">
                Moderate
              </span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-3 mt-3">
              <div
                className="bg-green-600 h-3 rounded-full"
                style={{ width: `${cityStats.airQuality}%` }}
              ></div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  const zones = [
    {
      id: "north-1",
      name: "North Zone 1",
      district: "North District",
      type: "zone",
      trafficLoad: 2558,
      wasteLevel: 33,
      energyUsage: 15889,
      activeAlerts: 5,
      services: {
        traffic: { consumption: 45, capacity: 5500, status: "operational" },
        waste: { consumption: 78, capacity: 2000, status: "warning" },
        energy: {
          consumption: 58,
          renewable: 24,
          gridHealth: 96,
          status: "warning",
        },
      },
    },
    {
      id: "north-2",
      name: "North Zone 2",
      district: "North District",
      type: "zone",
      trafficLoad: 1890,
      wasteLevel: 45,
      energyUsage: 12340,
      activeAlerts: 2,
      services: {
        traffic: { consumption: 32, capacity: 4800, status: "operational" },
        waste: { consumption: 92, capacity: 1800, status: "critical" },
        energy: {
          consumption: 62,
          renewable: 18,
          gridHealth: 94,
          status: "operational",
        },
      },
    },
    {
      id: "south-1",
      name: "South Zone 1",
      district: "South District",
      type: "zone",
      trafficLoad: 3120,
      wasteLevel: 28,
      energyUsage: 18200,
      activeAlerts: 3,
      services: {
        traffic: { consumption: 52, capacity: 6200, status: "warning" },
        waste: { consumption: 65, capacity: 2200, status: "operational" },
        energy: {
          consumption: 72,
          renewable: 32,
          gridHealth: 89,
          status: "warning",
        },
      },
    },
    {
      id: "east-1",
      name: "East Zone 1",
      district: "East District",
      type: "zone",
      trafficLoad: 2240,
      wasteLevel: 38,
      energyUsage: 14560,
      activeAlerts: 4,
      services: {
        traffic: { consumption: 38, capacity: 5000, status: "operational" },
        waste: { consumption: 85, capacity: 1900, status: "warning" },
        energy: {
          consumption: 68,
          renewable: 28,
          gridHealth: 92,
          status: "operational",
        },
      },
    },
  ];

  const HierarchyTable = () => {
    const [selectedZone, setSelectedZone] = useState(null);
    const [selectedService, setSelectedService] = useState("energy");
    const [pathAnalysis, setPathAnalysis] = useState(null);

    const analyzeDependencyPath = (serviceId) => {
      const dependencies = dependencyGraph.getDependencies(serviceId);
      const dependents = dependencyGraph.getDependents(serviceId);
      const impactScore = dependencyGraph.calculateImpactScore(serviceId);

      // Get tree path
      const node = cityTree.findNode(serviceId);
      const treePath = node ? node.getPath() : [];

      setPathAnalysis({
        service: serviceId,
        dependencies,
        dependents,
        impactScore,
        treePath,
      });
    };

    return (
      <div className="space-y-6">
        {/* Dependency Analysis Panel */}
        {pathAnalysis && (
          <div className="bg-white rounded-xl shadow border-2 border-blue-500 p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-bold text-gray-800 flex items-center gap-2">
                <Network className="w-6 h-6 text-blue-600" />
                Dependency Analysis:{" "}
                {cityTree.findNode(pathAnalysis.service)?.name}
              </h3>
              <button
                onClick={() => setPathAnalysis(null)}
                className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors"
              >
                Close
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="border-2 border-gray-200 rounded-lg p-4">
                <p className="text-sm font-bold text-gray-600 mb-3">
                  Tree Path (N-ary Tree)
                </p>
                <div className="space-y-2">
                  {pathAnalysis.treePath.map((node, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <span className="text-gray-400">{"→".repeat(idx)}</span>
                      <span className="text-sm font-semibold text-blue-600">
                        {node.name}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="border-2 border-gray-200 rounded-lg p-4">
                <p className="text-sm font-bold text-gray-600 mb-3">
                  Dependencies (Graph)
                </p>
                <div className="space-y-2">
                  {pathAnalysis.dependencies.length > 0 ? (
                    pathAnalysis.dependencies.map((dep, idx) => (
                      <div
                        key={idx}
                        className="flex items-center justify-between text-sm"
                      >
                        <span className="text-gray-700">
                          {cityTree.findNode(dep.node)?.name || dep.node}
                        </span>
                        <span
                          className={`px-2 py-1 rounded-full text-xs font-bold ${
                            dep.type === "critical"
                              ? "bg-red-100 text-red-700"
                              : dep.type === "high"
                              ? "bg-orange-100 text-orange-700"
                              : "bg-yellow-100 text-yellow-700"
                          }`}
                        >
                          W: {dep.weight}
                        </span>
                      </div>
                    ))
                  ) : (
                    <p className="text-sm text-gray-400">No dependencies</p>
                  )}
                </div>
              </div>

              <div className="border-2 border-gray-200 rounded-lg p-4">
                <p className="text-sm font-bold text-gray-600 mb-3">
                  Impact Analysis
                </p>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Impact Score</span>
                    <span className="text-2xl font-bold text-red-600">
                      {pathAnalysis.impactScore}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">
                      Services Affected
                    </span>
                    <span className="text-lg font-bold text-orange-600">
                      {pathAnalysis.dependents.length}
                    </span>
                  </div>
                  <div className="text-xs text-gray-500">
                    {pathAnalysis.impactScore >= 5
                      ? "🔴 Critical Infrastructure"
                      : pathAnalysis.impactScore >= 3
                      ? "🟡 High Priority"
                      : "🟢 Standard Priority"}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Zone Structure Panel */}
        <div className="bg-white rounded-xl shadow border-2 border-gray-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <MapPin className="w-6 h-6 text-blue-600" />
              <h3 className="text-xl font-bold text-gray-800">
                City Structure
              </h3>
              <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm font-semibold">
                {managedZones.length} Zones
              </span>
            </div>
            <button
              onClick={() => setShowAddZoneModal(true)}
              className="px-4 py-2 bg-green-600 text-white rounded-lg font-semibold hover:bg-green-700 transition-colors flex items-center gap-2"
            >
              <span className="text-xl">+</span>
              Add Zone
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
            {managedZones.map((zone) => (
              <div
                key={zone.id}
                onClick={() => setSelectedZone(zone)}
                className={`p-4 rounded-lg border-2 cursor-pointer transition-all relative group ${
                  selectedZone?.id === zone.id
                    ? "border-blue-500 bg-blue-50"
                    : "border-gray-200 hover:border-blue-300 bg-white"
                }`}
              >
                <div className="flex items-center gap-2 mb-2">
                  <MapPin
                    className={`w-4 h-4 ${
                      selectedZone?.id === zone.id
                        ? "text-blue-600"
                        : "text-gray-600"
                    }`}
                  />
                  <span className="font-bold text-gray-800 text-sm">
                    {zone.name}
                  </span>
                </div>
                <p className="text-xs text-gray-500">{zone.district}</p>

                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleDeleteZone(zone.id);
                  }}
                  className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity px-2 py-1 bg-red-600 text-white rounded text-xs font-semibold hover:bg-red-700"
                >
                  Delete
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Zone Details */}
        {selectedZone && (
          <div className="bg-white rounded-xl shadow border-2 border-gray-200 overflow-hidden">
            <div className="bg-gradient-to-r from-blue-600 to-indigo-600 p-4 text-white">
              <h3 className="text-2xl font-bold">{selectedZone.name}</h3>
              <p className="text-blue-100 text-sm">{selectedZone.district}</p>
            </div>

            {/* Zone Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 p-4 bg-gray-50">
              <div className="bg-white rounded-lg p-4 border-2 border-gray-200">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-gray-600">Traffic Load</span>
                  <Car className="w-5 h-5 text-blue-500" />
                </div>
                <p className="text-2xl font-bold text-gray-800">
                  {selectedZone.trafficLoad}
                </p>
              </div>

              <div className="bg-white rounded-lg p-4 border-2 border-gray-200">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-gray-600">Waste Level</span>
                  <Trash2 className="w-5 h-5 text-green-500" />
                </div>
                <p className="text-2xl font-bold text-gray-800">
                  {selectedZone.wasteLevel}%
                </p>
              </div>

              <div className="bg-white rounded-lg p-4 border-2 border-gray-200">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-gray-600">Energy Usage</span>
                  <Zap className="w-5 h-5 text-yellow-500" />
                </div>
                <p className="text-2xl font-bold text-gray-800">
                  {selectedZone.energyUsage} MW
                </p>
              </div>

              <div className="bg-white rounded-lg p-4 border-2 border-gray-200">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-gray-600">Active Alerts</span>
                  <AlertCircle className="w-5 h-5 text-red-500" />
                </div>
                <p className="text-2xl font-bold text-red-600">
                  {selectedZone.activeAlerts}
                </p>
              </div>
            </div>

            {/* Service Tabs */}
            <div className="flex gap-2 p-4 border-b border-gray-200">
              <button
                onClick={() => setSelectedService("traffic")}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg font-semibold transition-all ${
                  selectedService === "traffic"
                    ? "bg-blue-100 text-blue-700"
                    : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                }`}
              >
                <Car className="w-4 h-4" />
                Traffic
              </button>
              <button
                onClick={() => setSelectedService("waste")}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg font-semibold transition-all ${
                  selectedService === "waste"
                    ? "bg-green-100 text-green-700"
                    : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                }`}
              >
                <Trash2 className="w-4 h-4" />
                Waste
              </button>
              <button
                onClick={() => setSelectedService("energy")}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg font-semibold transition-all ${
                  selectedService === "energy"
                    ? "bg-yellow-100 text-yellow-700"
                    : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                }`}
              >
                <Zap className="w-4 h-4" />
                Energy
              </button>
            </div>

            {/* Service Details */}
            <div className="p-6">
              {selectedService === "traffic" && (
                <div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                    <div>
                      <p className="text-sm text-gray-600 mb-2">Consumption</p>
                      <p className="text-4xl font-bold text-gray-800">
                        {selectedZone.services.traffic.consumption}
                      </p>
                      <p className="text-sm text-gray-500">
                        / {selectedZone.services.traffic.capacity} capacity
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600 mb-2">
                        System Status
                      </p>
                      <div
                        className={`inline-block px-4 py-2 rounded-full font-semibold ${
                          selectedZone.services.traffic.status === "operational"
                            ? "bg-green-100 text-green-800"
                            : "bg-yellow-100 text-yellow-800"
                        }`}
                      >
                        {selectedZone.services.traffic.status.toUpperCase()}
                      </div>
                    </div>
                  </div>
                  <div className="flex gap-3">
                    <button
                      onClick={() => {
                        const newActivity = {
                          id: recentActivities.length + 1,
                          time: new Date().toLocaleTimeString("en-US", {
                            hour: "2-digit",
                            minute: "2-digit",
                          }),
                          service: "Traffic Control",
                          activity: `Optimizing traffic flow in ${selectedZone.name}`,
                          status: "pending",
                        };
                        setRecentActivities([newActivity, ...recentActivities]);
                      }}
                      className="px-6 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition-colors"
                    >
                      Optimize Traffic
                    </button>
                    <button
                      onClick={() => {
                        const newActivity = {
                          id: recentActivities.length + 1,
                          time: new Date().toLocaleTimeString("en-US", {
                            hour: "2-digit",
                            minute: "2-digit",
                          }),
                          service: "Traffic Control",
                          activity: `Rerouting traffic in ${selectedZone.name}`,
                          status: "pending",
                        };
                        setRecentActivities([newActivity, ...recentActivities]);
                      }}
                      className="px-6 py-3 bg-indigo-600 text-white rounded-lg font-semibold hover:bg-indigo-700 transition-colors"
                    >
                      Reroute Traffic
                    </button>
                  </div>
                </div>
              )}

              {selectedService === "waste" && (
                <div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                    <div>
                      <p className="text-sm text-gray-600 mb-2">Consumption</p>
                      <p className="text-4xl font-bold text-gray-800">
                        {selectedZone.services.waste.consumption}
                      </p>
                      <p className="text-sm text-gray-500">
                        / {selectedZone.services.waste.capacity} capacity
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600 mb-2">
                        System Status
                      </p>
                      <div
                        className={`inline-block px-4 py-2 rounded-full font-semibold ${
                          selectedZone.services.waste.status === "operational"
                            ? "bg-green-100 text-green-800"
                            : selectedZone.services.waste.status === "warning"
                            ? "bg-yellow-100 text-yellow-800"
                            : "bg-red-100 text-red-800"
                        }`}
                      >
                        {selectedZone.services.waste.status.toUpperCase()}
                      </div>
                    </div>
                  </div>
                  <div className="flex gap-3">
                    <button
                      onClick={() => {
                        const newActivity = {
                          id: recentActivities.length + 1,
                          time: new Date().toLocaleTimeString("en-US", {
                            hour: "2-digit",
                            minute: "2-digit",
                          }),
                          service: "Waste Management",
                          activity: `Scheduling collection for ${selectedZone.name}`,
                          status: "pending",
                        };
                        setRecentActivities([newActivity, ...recentActivities]);
                      }}
                      className="px-6 py-3 bg-green-600 text-white rounded-lg font-semibold hover:bg-green-700 transition-colors"
                    >
                      Schedule Collection
                    </button>
                    <button
                      onClick={() => {
                        const newActivity = {
                          id: recentActivities.length + 1,
                          time: new Date().toLocaleTimeString("en-US", {
                            hour: "2-digit",
                            minute: "2-digit",
                          }),
                          service: "Waste Management",
                          activity: `Optimizing waste routes in ${selectedZone.name}`,
                          status: "pending",
                        };
                        setRecentActivities([newActivity, ...recentActivities]);
                      }}
                      className="px-6 py-3 bg-emerald-600 text-white rounded-lg font-semibold hover:bg-emerald-700 transition-colors"
                    >
                      Optimize Routes
                    </button>
                  </div>
                </div>
              )}

              {selectedService === "energy" && (
                <div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
                    <div>
                      <p className="text-sm text-gray-600 mb-2">Consumption</p>
                      <p className="text-4xl font-bold text-gray-800">
                        {selectedZone.services.energy.consumption}
                      </p>
                      <p className="text-sm text-gray-500">/ 5500 MW</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600 mb-2">Renewable</p>
                      <p className="text-4xl font-bold text-green-600">
                        {selectedZone.services.energy.renewable}%
                      </p>
                      <p className="text-sm text-gray-500">Green energy</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600 mb-2">Grid Health</p>
                      <p className="text-4xl font-bold text-blue-600">
                        {selectedZone.services.energy.gridHealth}%
                      </p>
                      <p className="text-sm text-gray-500">System status</p>
                    </div>
                  </div>
                  <div className="flex gap-3">
                    <button
                      onClick={() => {
                        const newActivity = {
                          id: recentActivities.length + 1,
                          time: new Date().toLocaleTimeString("en-US", {
                            hour: "2-digit",
                            minute: "2-digit",
                          }),
                          service: "Energy Distribution",
                          activity: `Balancing load in ${selectedZone.name}`,
                          status: "pending",
                        };
                        setRecentActivities([newActivity, ...recentActivities]);
                      }}
                      className="px-6 py-3 bg-yellow-600 text-white rounded-lg font-semibold hover:bg-yellow-700 transition-colors"
                    >
                      Balance Load
                    </button>
                    <button
                      onClick={() => {
                        const newActivity = {
                          id: recentActivities.length + 1,
                          time: new Date().toLocaleTimeString("en-US", {
                            hour: "2-digit",
                            minute: "2-digit",
                          }),
                          service: "Energy Distribution",
                          activity: `Optimizing energy distribution in ${selectedZone.name}`,
                          status: "pending",
                        };
                        setRecentActivities([newActivity, ...recentActivities]);
                      }}
                      className="px-6 py-3 bg-orange-600 text-white rounded-lg font-semibold hover:bg-orange-700 transition-colors"
                    >
                      Optimize Energy
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Department Tables */}
        {cityTree.children.map((dept) => {
          const Icon = getIcon(dept.id);
          return (
            <div
              key={dept.id}
              className="bg-white rounded-xl shadow border-2 border-gray-200 overflow-hidden"
            >
              <div
                className={`p-4 ${getStatusBg(
                  dept.status
                )} border-b-2 border-gray-200`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Icon
                      className={`w-7 h-7 ${getStatusColor(dept.status)}`}
                    />
                    <div>
                      <h3 className="text-xl font-bold text-gray-800">
                        {dept.name}
                      </h3>
                      <p className="text-sm text-gray-600">
                        {dept.children?.length || 0} Services •{" "}
                        {dept.metrics.staff} Staff • Budget: $
                        {dept.metrics.budget}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <div
                      className={`inline-block px-3 py-1 rounded-full text-sm font-semibold ${
                        dept.status === "operational"
                          ? "bg-green-200 text-green-800"
                          : "bg-yellow-200 text-yellow-800"
                      }`}
                    >
                      {dept.status.toUpperCase()}
                    </div>
                    <p className="text-sm text-gray-600 mt-1">
                      Efficiency:{" "}
                      <span className="font-bold text-blue-600">
                        {dept.metrics.efficiency}%
                      </span>
                    </p>
                  </div>
                </div>
              </div>

              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">
                      Service Name
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">
                      Units
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">
                      Uptime
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">
                      Dependencies
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {dept.children?.map((service) => {
                    const impactScore = dependencyGraph.calculateImpactScore(
                      service.id
                    );
                    const dependencies = dependencyGraph.getDependencies(
                      service.id
                    );

                    return (
                      <tr
                        key={service.id}
                        className="hover:bg-gray-50 transition-colors"
                      >
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className="text-sm font-semibold text-gray-800">
                            {service.name}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center gap-2">
                            {service.status === "operational" ? (
                              <CheckCircle className="w-5 h-5 text-green-500" />
                            ) : (
                              <AlertCircle className="w-5 h-5 text-yellow-500" />
                            )}
                            <span
                              className={`text-sm font-medium ${
                                service.status === "operational"
                                  ? "text-green-700"
                                  : "text-yellow-700"
                              }`}
                            >
                              {service.status}
                            </span>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className="text-sm font-bold text-gray-700">
                            {service.data.units}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className="text-sm font-bold text-blue-600">
                            {service.data.uptime}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-2">
                            <span className="text-sm text-gray-600">
                              {dependencies.length} deps
                            </span>
                            {impactScore > 0 && (
                              <span
                                className={`px-2 py-1 rounded-full text-xs font-bold ${
                                  impactScore >= 5
                                    ? "bg-red-100 text-red-700"
                                    : impactScore >= 3
                                    ? "bg-orange-100 text-orange-700"
                                    : "bg-yellow-100 text-yellow-700"
                                }`}
                              >
                                Impact: {impactScore}
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <button
                            onClick={() => analyzeDependencyPath(service.id)}
                            className="px-3 py-1 bg-blue-600 text-white rounded-lg text-xs font-semibold hover:bg-blue-700 transition-colors"
                          >
                            Analyze
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          );
        })}
      </div>
    );
  };

  const RecentActivity = () => {
    return (
      <div className="bg-white rounded-xl shadow border-2 border-gray-200 overflow-hidden">
        <div className="p-6 border-b border-gray-200">
          <h3 className="text-2xl font-bold text-gray-800">Recent Activity</h3>
        </div>

        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-4 text-left text-sm font-bold text-gray-700 uppercase tracking-wider">
                Time
              </th>
              <th className="px-6 py-4 text-left text-sm font-bold text-gray-700 uppercase tracking-wider">
                Service
              </th>
              <th className="px-6 py-4 text-left text-sm font-bold text-gray-700 uppercase tracking-wider">
                Activity
              </th>
              <th className="px-6 py-4 text-left text-sm font-bold text-gray-700 uppercase tracking-wider">
                Status
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {recentActivities.map((activity) => (
              <tr
                key={activity.id}
                className="hover:bg-gray-50 transition-colors"
              >
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className="text-sm font-semibold text-gray-800">
                    {activity.time}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className="text-sm font-medium text-gray-700">
                    {activity.service}
                  </span>
                </td>
                <td className="px-6 py-4">
                  <span className="text-sm text-gray-700">
                    {activity.activity}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-semibold ${
                      activity.status === "completed"
                        ? "bg-green-100 text-green-800"
                        : "bg-yellow-100 text-yellow-800"
                    }`}
                  >
                    {activity.status.charAt(0).toUpperCase() +
                      activity.status.slice(1)}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  };

  const NetworkGraph = () => {
    const [positions, setPositions] = useState({});
    const [showWeights, setShowWeights] = useState(true);
    const width = 800;
    const height = 700;

    useEffect(() => {
      const centerX = width / 2;
      const centerY = height / 2;
      const radius = 180;
      const newPositions = { city: { x: centerX, y: centerY } };

      cityTree.children.forEach((dept, i) => {
        const angle = (i / cityTree.children.length) * 2 * Math.PI;
        newPositions[dept.id] = {
          x: centerX + Math.cos(angle) * radius,
          y: centerY + Math.sin(angle) * radius,
        };

        dept.children.forEach((service, j) => {
          const serviceAngle = angle + (j - 1) * 0.3;
          const serviceRadius = radius + 150;
          newPositions[service.id] = {
            x: centerX + Math.cos(serviceAngle) * serviceRadius,
            y: centerY + Math.sin(serviceAngle) * serviceRadius,
          };
        });
      });

      setPositions(newPositions);
    }, []);

    const connections = [];

    // Add hierarchical connections from tree
    cityTree.children.forEach((dept) => {
      connections.push({
        from: "city",
        to: dept.id,
        type: "hierarchy",
        weight: null,
      });
      dept.children.forEach((service) => {
        connections.push({
          from: dept.id,
          to: service.id,
          type: "hierarchy",
          weight: null,
        });
      });
    });

    // Add weighted dependency connections from graph
    dependencyGraph.edges.forEach((edge) => {
      connections.push({
        from: edge.from,
        to: edge.to,
        type: "dependency",
        weight: edge.weight,
        edgeType: edge.type,
      });
    });

    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between bg-white rounded-lg p-4 border-2 border-gray-200">
          <div>
            <p className="text-sm font-bold text-gray-700">
              Graph Visualization
            </p>
            <p className="text-xs text-gray-500">
              Showing N-ary Tree hierarchy + Weighted dependency edges
            </p>
          </div>
          <button
            onClick={() => setShowWeights(!showWeights)}
            className={`px-4 py-2 rounded-lg font-semibold transition-all ${
              showWeights
                ? "bg-blue-600 text-white"
                : "bg-gray-200 text-gray-700"
            }`}
          >
            {showWeights ? "Hide" : "Show"} Weights
          </button>
        </div>

        <div className="relative w-full bg-gray-50 rounded-lg overflow-auto border-2 border-gray-200">
          <div
            className="relative"
            style={{
              width: `${width}px`,
              height: `${height}px`,
              minWidth: "800px",
              minHeight: "700px",
            }}
          >
            <svg
              className="absolute inset-0 w-full h-full"
              style={{ width: `${width}px`, height: `${height}px` }}
            >
              {connections.map((conn, i) => {
                const from = positions[conn.from];
                const to = positions[conn.to];
                if (!from || !to) return null;

                const midX = (from.x + to.x) / 2;
                const midY = (from.y + to.y) / 2;

                return (
                  <g key={i}>
                    <line
                      x1={from.x}
                      y1={from.y}
                      x2={to.x}
                      y2={to.y}
                      stroke={
                        conn.type === "hierarchy"
                          ? "#94a3b8"
                          : conn.edgeType === "critical"
                          ? "#dc2626"
                          : conn.edgeType === "high"
                          ? "#ea580c"
                          : "#3b82f6"
                      }
                      strokeWidth={conn.type === "hierarchy" ? "2" : "3"}
                      strokeDasharray={conn.type === "dependency" ? "5,5" : "0"}
                      opacity="0.6"
                    />
                    {showWeights && conn.weight && (
                      <text
                        x={midX}
                        y={midY}
                        fill={
                          conn.edgeType === "critical"
                            ? "#dc2626"
                            : conn.edgeType === "high"
                            ? "#ea580c"
                            : "#3b82f6"
                        }
                        fontSize="12"
                        fontWeight="bold"
                        textAnchor="middle"
                        className="pointer-events-none"
                      >
                        {conn.weight}
                      </text>
                    )}
                  </g>
                );
              })}
            </svg>

            {Object.entries(positions).map(([id, pos]) => {
              const node = cityTree.findNode(id);
              if (!node) return null;

              const Icon = getIcon(node.id);
              const size =
                node.type === "root"
                  ? 60
                  : node.type === "department"
                  ? 50
                  : 40;
              const impactScore = dependencyGraph.calculateImpactScore(id);

              return (
                <div
                  key={id}
                  className={`absolute cursor-pointer transition-transform ${
                    hoveredNode === id ? "scale-110" : "scale-100"
                  }`}
                  style={{
                    left: pos.x - size / 2,
                    top: pos.y - size / 2,
                    width: size,
                    height: size,
                  }}
                  onMouseEnter={() => setHoveredNode(id)}
                  onMouseLeave={() => setHoveredNode(null)}
                  onClick={() => setSelectedDepartment(node)}
                >
                  <div
                    className={`w-full h-full rounded-full ${getStatusBg(
                      node.status
                    )} flex items-center justify-center border-2 ${
                      selectedDepartment?.id === id
                        ? "border-blue-500 border-4"
                        : "border-white"
                    } shadow-lg relative`}
                  >
                    <Icon
                      className={`w-1/2 h-1/2 ${getStatusColor(
                        node?.status || "operational"
                      )}`}
                    />
                    {impactScore > 0 && (
                      <div className="absolute -top-1 -right-1 bg-red-600 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs font-bold">
                        {impactScore}
                      </div>
                    )}
                  </div>
                  <div className="absolute top-full mt-1 left-1/2 transform -translate-x-1/2 bg-white px-2 py-1 rounded shadow text-xs whitespace-nowrap font-semibold">
                    {node.name}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="w-full">
        <div className="bg-white shadow-xl">
          <div className="bg-gradient-to-r from-blue-600 to-indigo-700 p-6 text-white">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-3xl font-bold flex items-center gap-3">
                  <Network className="w-8 h-8" />
                  Smart City Management System
                </h1>
                <p className="text-blue-100 mt-2">
                  Comprehensive city operations & interconnections
                </p>
              </div>
              <div className="flex items-center gap-4">
                <Activity className="w-12 h-12 opacity-50" />
                <button
                  onClick={() => setIsLoggedIn(false)}
                  className="px-4 py-2 bg-white bg-opacity-20 hover:bg-opacity-30 rounded-lg font-semibold transition-all"
                >
                  Logout
                </button>
              </div>
            </div>
          </div>

          <div className="border-b border-gray-200 bg-gray-50 px-6 py-4">
            <div className="flex gap-4">
              <button
                onClick={() => setSelectedView("dashboard")}
                className={`px-6 py-2 rounded-lg font-semibold transition-all ${
                  selectedView === "dashboard"
                    ? "bg-blue-600 text-white shadow-lg"
                    : "bg-white text-gray-700 hover:bg-gray-100"
                }`}
              >
                Dashboard
              </button>
              <button
                onClick={() => setSelectedView("hierarchy")}
                className={`px-6 py-2 rounded-lg font-semibold transition-all ${
                  selectedView === "hierarchy"
                    ? "bg-blue-600 text-white shadow-lg"
                    : "bg-white text-gray-700 hover:bg-gray-100"
                }`}
              >
                Zone Management
              </button>
              <button
                onClick={() => setSelectedView("network")}
                className={`px-6 py-2 rounded-lg font-semibold transition-all ${
                  selectedView === "network"
                    ? "bg-blue-600 text-white shadow-lg"
                    : "bg-white text-gray-700 hover:bg-gray-100"
                }`}
              >
                Network Graph
              </button>
              <button
                onClick={() => setSelectedView("activity")}
                className={`px-6 py-2 rounded-lg font-semibold transition-all ${
                  selectedView === "activity"
                    ? "bg-blue-600 text-white shadow-lg"
                    : "bg-white text-gray-700 hover:bg-gray-100"
                }`}
              >
                Recent Activity
              </button>
            </div>
          </div>

          <div className="p-6">
            {selectedView === "dashboard" && <Dashboard />}

            {selectedView === "activity" && <RecentActivity />}

            {selectedView === "hierarchy" && (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2">
                  <HierarchyTable />
                </div>

                <div className="lg:col-span-1">
                  <div className="bg-white rounded-xl border-2 border-gray-200 p-6 sticky top-6">
                    {selectedDepartment ? (
                      <>
                        <div className="flex items-center gap-3 mb-4">
                          {React.createElement(getIcon(selectedDepartment.id), {
                            className: `w-8 h-8 ${getStatusColor(
                              selectedDepartment.status
                            )}`,
                          })}
                          <h3 className="text-xl font-bold text-gray-800">
                            {selectedDepartment.name}
                          </h3>
                        </div>

                        <div
                          className={`inline-block px-3 py-1 rounded-full text-sm font-semibold mb-4 ${
                            selectedDepartment.status === "operational"
                              ? "bg-green-100 text-green-800"
                              : "bg-yellow-100 text-yellow-800"
                          }`}
                        >
                          {selectedDepartment.status.toUpperCase()}
                        </div>

                        {selectedDepartment.metrics && (
                          <div className="space-y-4">
                            <div>
                              <div className="flex justify-between text-sm mb-1">
                                <span className="text-gray-600">
                                  Efficiency
                                </span>
                                <span className="font-bold text-blue-600">
                                  {selectedDepartment.metrics.efficiency}%
                                </span>
                              </div>
                              <div className="w-full bg-gray-200 rounded-full h-2">
                                <div
                                  className="bg-blue-600 h-2 rounded-full transition-all"
                                  style={{
                                    width: `${selectedDepartment.metrics.efficiency}%`,
                                  }}
                                ></div>
                              </div>
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                              <div className="p-3 bg-blue-50 rounded-lg">
                                <span className="text-xs text-gray-600">
                                  Budget
                                </span>
                                <p className="text-lg font-bold text-blue-600">
                                  ${selectedDepartment.metrics.budget}
                                </p>
                              </div>
                              <div className="p-3 bg-purple-50 rounded-lg">
                                <span className="text-xs text-gray-600">
                                  Staff
                                </span>
                                <p className="text-lg font-bold text-purple-600">
                                  {selectedDepartment.metrics.staff}
                                </p>
                              </div>
                            </div>

                            <div className="flex items-center justify-between p-3 bg-yellow-50 rounded-lg">
                              <span className="text-sm text-gray-600">
                                Active Alerts
                              </span>
                              <span className="text-2xl font-bold text-yellow-600">
                                {selectedDepartment.metrics.alerts}
                              </span>
                            </div>
                          </div>
                        )}

                        {selectedDepartment.units && (
                          <div className="mt-4 space-y-2">
                            <div className="flex justify-between text-sm">
                              <span className="text-gray-600">Total Units</span>
                              <span className="font-bold">
                                {selectedDepartment.units}
                              </span>
                            </div>
                            <div className="flex justify-between text-sm">
                              <span className="text-gray-600">Uptime</span>
                              <span className="font-bold text-green-600">
                                {selectedDepartment.uptime}
                              </span>
                            </div>
                          </div>
                        )}
                      </>
                    ) : (
                      <div className="text-center text-gray-500 py-12">
                        <Network className="w-16 h-16 mx-auto mb-4 opacity-50" />
                        <p>Select a department or service to view details</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {selectedView === "network" && (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2">
                  <div className="bg-white rounded-xl border-2 border-gray-200 p-6">
                    <NetworkGraph />
                  </div>

                  <div className="mt-4 bg-white rounded-xl border-2 border-gray-200 p-4">
                    <h3 className="font-bold text-gray-700 mb-3">Legend</h3>
                    <div className="flex flex-wrap gap-4 text-sm">
                      <div className="flex items-center gap-2">
                        <div className="w-4 h-4 bg-green-100 border-2 border-green-500 rounded"></div>
                        <span>Operational</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="w-4 h-4 bg-yellow-100 border-2 border-yellow-500 rounded"></div>
                        <span>Warning</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-0.5 bg-gray-400"></div>
                        <span>Hierarchy</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <div
                          className="w-8 h-0.5 bg-blue-500 border-dashed"
                          style={{ borderTop: "2px dashed" }}
                        ></div>
                        <span>Interconnection</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="lg:col-span-1">
                  <div className="bg-white rounded-xl border-2 border-gray-200 p-6 sticky top-6">
                    {selectedDepartment ? (
                      <>
                        <div className="flex items-center gap-3 mb-4">
                          {React.createElement(getIcon(selectedDepartment.id), {
                            className: `w-8 h-8 ${getStatusColor(
                              selectedDepartment.status
                            )}`,
                          })}
                          <h3 className="text-xl font-bold text-gray-800">
                            {selectedDepartment.name}
                          </h3>
                        </div>

                        <div
                          className={`inline-block px-3 py-1 rounded-full text-sm font-semibold mb-4 ${
                            selectedDepartment.status === "operational"
                              ? "bg-green-100 text-green-800"
                              : "bg-yellow-100 text-yellow-800"
                          }`}
                        >
                          {selectedDepartment.status.toUpperCase()}
                        </div>

                        {selectedDepartment.metrics && (
                          <div className="space-y-4">
                            <div>
                              <div className="flex justify-between text-sm mb-1">
                                <span className="text-gray-600">
                                  Efficiency
                                </span>
                                <span className="font-bold text-blue-600">
                                  {selectedDepartment.metrics.efficiency}%
                                </span>
                              </div>
                              <div className="w-full bg-gray-200 rounded-full h-2">
                                <div
                                  className="bg-blue-600 h-2 rounded-full transition-all"
                                  style={{
                                    width: `${selectedDepartment.metrics.efficiency}%`,
                                  }}
                                ></div>
                              </div>
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                              <div className="p-3 bg-blue-50 rounded-lg">
                                <span className="text-xs text-gray-600">
                                  Budget
                                </span>
                                <p className="text-lg font-bold text-blue-600">
                                  ${selectedDepartment.metrics.budget}
                                </p>
                              </div>
                              <div className="p-3 bg-purple-50 rounded-lg">
                                <span className="text-xs text-gray-600">
                                  Staff
                                </span>
                                <p className="text-lg font-bold text-purple-600">
                                  {selectedDepartment.metrics.staff}
                                </p>
                              </div>
                            </div>

                            <div className="flex items-center justify-between p-3 bg-yellow-50 rounded-lg">
                              <span className="text-sm text-gray-600">
                                Active Alerts
                              </span>
                              <span className="text-2xl font-bold text-yellow-600">
                                {selectedDepartment.metrics.alerts}
                              </span>
                            </div>
                          </div>
                        )}

                        {selectedDepartment.units && (
                          <div className="mt-4 space-y-2">
                            <div className="flex justify-between text-sm">
                              <span className="text-gray-600">Total Units</span>
                              <span className="font-bold">
                                {selectedDepartment.units}
                              </span>
                            </div>
                            <div className="flex justify-between text-sm">
                              <span className="text-gray-600">Uptime</span>
                              <span className="font-bold text-green-600">
                                {selectedDepartment.uptime}
                              </span>
                            </div>
                          </div>
                        )}
                      </>
                    ) : (
                      <div className="text-center text-gray-500 py-12">
                        <Network className="w-16 h-16 mx-auto mb-4 opacity-50" />
                        <p>Select a department or service to view details</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};



export default App;
