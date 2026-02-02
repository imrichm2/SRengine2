#include "SRengine2/Renderer.h"
#include <iostream>

int main() {
    std::cout << "Testing Renderer..." << std::endl;

    SRengine2::Renderer renderer;
    
    // Test initialization
    if (!renderer.initialize()) {
        std::cerr << "Renderer initialization failed!" << std::endl;
        return 1;
    }
    
    // Test render operations
    renderer.clear();
    renderer.render();
    renderer.present();
    
    // Test shutdown
    renderer.shutdown();

    std::cout << "All Renderer tests passed!" << std::endl;
    return 0;
}
