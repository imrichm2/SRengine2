cmake_minimum_required(VERSION 3.10)

# Engine test
add_executable(test_engine test_engine.cpp)
target_link_libraries(test_engine srengine2)
add_test(NAME EngineTest COMMAND test_engine)

# Renderer test
add_executable(test_renderer test_renderer.cpp)
target_link_libraries(test_renderer srengine2)
add_test(NAME RendererTest COMMAND test_renderer)
