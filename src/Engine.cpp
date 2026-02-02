#include "SRengine2/Engine.h"
#include <iostream>

namespace SRengine2 {

Engine::Engine() : running(false), name("SRengine2") {
}

Engine::~Engine() {
    if (running) {
        shutdown();
    }
}

bool Engine::initialize() {
    std::cout << "Initializing " << name << "..." << std::endl;
    running = true;
    return true;
}

void Engine::shutdown() {
    std::cout << "Shutting down " << name << "..." << std::endl;
    running = false;
}

void Engine::run() {
    if (!running) {
        std::cerr << "Engine not initialized!" << std::endl;
        return;
    }

    std::cout << "Engine running..." << std::endl;
}

bool Engine::isRunning() const {
    return running;
}

void Engine::stop() {
    running = false;
}

} // namespace SRengine2
