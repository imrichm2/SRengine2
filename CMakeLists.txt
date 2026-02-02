cmake_minimum_required(VERSION 3.10)
project(SRengine2 VERSION 1.0.0 LANGUAGES CXX)

set(CMAKE_CXX_STANDARD 17)
set(CMAKE_CXX_STANDARD_REQUIRED ON)

# Include directories
include_directories(${PROJECT_SOURCE_DIR}/include)

# Source files
set(SRENGINE_SOURCES
    src/Engine.cpp
    src/Renderer.cpp
)

# Header files
set(SRENGINE_HEADERS
    include/SRengine2/Engine.h
    include/SRengine2/Renderer.h
)

# Create library
add_library(srengine2 STATIC ${SRENGINE_SOURCES} ${SRENGINE_HEADERS})

# Examples
add_subdirectory(examples)

# Testing
enable_testing()
add_subdirectory(tests)
