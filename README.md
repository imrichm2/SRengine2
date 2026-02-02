# SRengine2
THE SR Engine - A Simple Rendering Engine

## Overview

SRengine2 is a lightweight rendering engine written in C++. It provides a basic framework for building graphics applications with a simple and extensible architecture.

## Features

- **Engine Core**: Main engine initialization and lifecycle management
- **Renderer**: Basic rendering interface with clear/present operations
- **Examples**: Sample applications demonstrating engine usage
- **Tests**: Unit tests for core components

## Building

### Requirements

- CMake 3.10 or higher
- C++17 compatible compiler (GCC, Clang, MSVC)

### Build Instructions

```bash
# Create build directory
mkdir build
cd build

# Configure
cmake ..

# Build
cmake --build .

# Run tests
ctest

# Run example
./examples/basic_example
```

## Project Structure

```
SRengine2/
├── include/          # Public header files
│   └── SRengine2/
├── src/              # Implementation files
├── examples/         # Example applications
├── tests/            # Unit tests
├── CMakeLists.txt    # Main build configuration
├── LICENSE           # MIT License
└── README.md         # This file
```

## Usage

```cpp
#include "SRengine2/Engine.h"
#include "SRengine2/Renderer.h"

int main() {
    SRengine2::Engine engine;
    SRengine2::Renderer renderer;

    engine.initialize();
    renderer.initialize();

    engine.run();
    renderer.render();

    renderer.shutdown();
    engine.shutdown();

    return 0;
}
```

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.
