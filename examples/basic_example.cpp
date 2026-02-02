#include "SRengine2/Engine.h"
#include "SRengine2/Renderer.h"
#include <iostream>

int main() {
    std::cout << "SRengine2 Basic Example" << std::endl;
    std::cout << "======================" << std::endl;

    SRengine2::Engine engine;
    SRengine2::Renderer renderer;

    if (!engine.initialize()) {
        std::cerr << "Failed to initialize engine!" << std::endl;
        return 1;
    }

    if (!renderer.initialize()) {
        std::cerr << "Failed to initialize renderer!" << std::endl;
        return 1;
    }

    engine.run();
    renderer.render();

    renderer.shutdown();
    engine.shutdown();

    std::cout << "Example completed successfully!" << std::endl;
    return 0;
}
