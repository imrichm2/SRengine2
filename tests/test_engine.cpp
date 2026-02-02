#include "SRengine2/Engine.h"
#include <iostream>
#include <cassert>

int main() {
    std::cout << "Testing Engine..." << std::endl;

    SRengine2::Engine engine;
    
    // Test initial state
    assert(!engine.isRunning());
    
    // Test initialization
    assert(engine.initialize());
    assert(engine.isRunning());
    
    // Test run
    engine.run();
    
    // Test stop
    engine.stop();
    assert(!engine.isRunning());
    
    // Test shutdown
    engine.shutdown();
    assert(!engine.isRunning());

    std::cout << "All Engine tests passed!" << std::endl;
    return 0;
}
